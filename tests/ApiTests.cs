using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using HomeService.Api.Services;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Data.Sqlite;
using Microsoft.Extensions.DependencyInjection;

namespace HomeService.Tests;

/// <summary>Runs the real app on a temporary database with the clock fixed at 12 noon in India on 10 March 2026.</summary>
public class ApiFactory : WebApplicationFactory<Program>
{
    private readonly string _path = Path.Combine(Path.GetTempPath(), $"hs-{Guid.NewGuid():N}.db");

    protected override void ConfigureWebHost(IWebHostBuilder b)
    {
        b.UseEnvironment("Development");
        b.UseSetting("ConnectionStrings:Default", $"Data Source={_path}");
        b.UseSetting("Admin:Password", "test-password");
        b.UseSetting("RateLimits:public-forms", "1000");
        b.ConfigureTestServices(s => s.AddSingleton<TimeProvider>(new FixedClock()));
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        using (var c = new SqliteConnection($"Data Source={_path}")) SqliteConnection.ClearPool(c);
        File.Delete(_path);
    }

    private class FixedClock : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => new(2026, 3, 10, 6, 30, 0, TimeSpan.Zero);
    }
}

public class ApiTests : IDisposable
{
    private readonly ApiFactory _factory = new();
    private readonly HttpClient _client;

    public ApiTests() => _client = _factory.CreateClient();
    public void Dispose() => _factory.Dispose();

    private static object Booking(string date = "2026-03-11", int slot = 9, string phone = "98765 43210", string pin = "600042") => new
    {
        serviceOptionId = 1, customerName = "Test Customer", phone, address = "12 Test Street",
        pincode = pin, visitDate = date, slotStartHour = slot
    };

    private async Task<string> CreateAsync()
    {
        var res = await _client.PostAsJsonAsync("/api/bookings", Booking());
        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        return (await res.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("reference").GetString()!;
    }

    private async Task LoginAsync() =>
        (await _client.PostAsJsonAsync("/api/admin/login", new { password = "test-password" })).EnsureSuccessStatusCode();

    [Fact]
    public async Task Customer_can_book_track_and_cancel()
    {
        var reference = await CreateAsync();
        var lookup = new { reference, phone = "+91 98765-43210" };

        var tracked = await (await _client.PostAsJsonAsync("/api/bookings/track", lookup)).Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("New", tracked.GetProperty("status").GetString());

        var cancelled = await (await _client.PostAsJsonAsync("/api/bookings/cancel", lookup)).Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("Cancelled", cancelled.GetProperty("status").GetString());
        Assert.Equal(HttpStatusCode.BadRequest, (await _client.PostAsJsonAsync("/api/bookings/cancel", lookup)).StatusCode);
    }

    [Fact]
    public async Task Tracking_with_the_wrong_phone_finds_nothing()
    {
        var res = await _client.PostAsJsonAsync("/api/bookings/track", new { reference = await CreateAsync(), phone = "9000000000" });
        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    [Theory]
    [InlineData("2026-03-09", 9, "9876543210", "600042", "SlotStartHour")]  // yesterday
    [InlineData("2026-03-10", 11, "9876543210", "600042", "SlotStartHour")] // already started today
    [InlineData("2026-04-10", 9, "9876543210", "600042", "SlotStartHour")]  // more than 30 days ahead
    [InlineData("2026-03-11", 10, "9876543210", "600042", "SlotStartHour")] // not a real slot
    [InlineData("2026-03-11", 9, "12345", "600042", "Phone")]
    [InlineData("2026-03-11", 9, "9876543210", "560001", "Pincode")]        // Bengaluru
    public async Task Invalid_bookings_are_rejected(string date, int slot, string phone, string pin, string field)
    {
        var res = await _client.PostAsJsonAsync("/api/bookings", Booking(date, slot, phone, pin));
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        Assert.True((await res.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("errors").TryGetProperty(field, out _));
    }

    [Fact]
    public async Task A_slot_is_never_overbooked_by_simultaneous_requests()
    {
        var results = await Task.WhenAll(Enumerable.Range(0, 10).Select(_ => _client.PostAsJsonAsync("/api/bookings", Booking())));
        Assert.Equal(BookingService.VisitsPerSlot, results.Count(r => r.StatusCode == HttpStatusCode.Created));
        Assert.Equal(10 - BookingService.VisitsPerSlot, results.Count(r => r.StatusCode == HttpStatusCode.BadRequest));

        var slots = await _client.GetFromJsonAsync<JsonElement>("/api/bookings/slots?date=2026-03-11");
        Assert.False(slots[0].GetProperty("available").GetBoolean());
        Assert.True(slots[1].GetProperty("available").GetBoolean());
    }

    [Fact]
    public async Task Admin_pages_need_a_login()
    {
        Assert.Equal(HttpStatusCode.Unauthorized, (await _client.GetAsync("/api/admin/bookings")).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await _client.PostAsJsonAsync("/api/admin/login", new { password = "wrong" })).StatusCode);
    }

    [Fact]
    public async Task Admin_can_assign_and_complete_but_not_reopen_a_booking()
    {
        var reference = await CreateAsync();
        await LoginAsync();
        var page = await _client.GetFromJsonAsync<JsonElement>($"/api/admin/bookings?status=New&search={reference.ToLower()}");
        var url = $"/api/admin/bookings/{page.GetProperty("items")[0].GetProperty("id").GetInt32()}";

        (await _client.PatchAsJsonAsync(url, new { status = "Confirmed", technician = "Kumar" })).EnsureSuccessStatusCode();
        (await _client.PatchAsJsonAsync(url, new { status = "Completed", technician = "Kumar" })).EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.BadRequest, (await _client.PatchAsJsonAsync(url, new { status = "New" })).StatusCode);
    }

    [Fact]
    public async Task Enquiries_reach_the_admin_and_can_be_handled()
    {
        var created = await _client.PostAsJsonAsync("/api/enquiries", new { type = "Callback", name = "Test", phone = "9876543210" });
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        await LoginAsync();
        var list = await _client.GetFromJsonAsync<JsonElement>("/api/admin/enquiries");
        var res = await _client.PatchAsJsonAsync($"/api/admin/enquiries/{list[0].GetProperty("id").GetInt32()}", new { handled = true });
        Assert.Equal(HttpStatusCode.NoContent, res.StatusCode);
    }
}
