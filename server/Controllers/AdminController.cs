using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using HomeService.Api.Data;
using HomeService.Api.Models;
using HomeService.Api.Services;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;

namespace HomeService.Api.Controllers;

public record AdminPassword(string Value);

[ApiController, Route("api/admin"), Authorize]
public class AdminController(AppDbContext db, BookingService bookings, AdminPassword password) : ControllerBase
{
    private const int PageSize = 20;

    [HttpPost("login"), AllowAnonymous, EnableRateLimiting("login")]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        // Comparing hashes in fixed time avoids leaking how much of the password matched.
        var ok = CryptographicOperations.FixedTimeEquals(
            SHA256.HashData(Encoding.UTF8.GetBytes(request.Password)),
            SHA256.HashData(Encoding.UTF8.GetBytes(password.Value)));
        if (!ok) return Unauthorized();

        var identity = new ClaimsIdentity([new Claim(ClaimTypes.Name, "admin")], CookieAuthenticationDefaults.AuthenticationScheme);
        await HttpContext.SignInAsync(new ClaimsPrincipal(identity));
        return NoContent();
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        await HttpContext.SignOutAsync();
        return NoContent();
    }

    [HttpGet("bookings")]
    public async Task<AdminBookingPage> Bookings(BookingStatus? status, string? search, int page = 1, CancellationToken ct = default)
    {
        page = Math.Clamp(page, 1, 100_000);
        var query = db.Bookings.AsNoTracking();
        if (status is not null) query = query.Where(b => b.Status == status);
        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(b => b.Reference.ToLower().Contains(term) || b.Phone.Contains(term)
                || b.CustomerName.ToLower().Contains(term) || b.Pincode.Contains(term));
        }
        var total = await query.CountAsync(ct);
        var items = await query.Include(b => b.ServiceOption!).ThenInclude(o => o.ApplianceService)
            .OrderByDescending(b => b.VisitDate).ThenBy(b => b.SlotStartHour).ThenBy(b => b.Id)
            .Skip((page - 1) * PageSize).Take(PageSize).ToListAsync(ct);
        return new AdminBookingPage([.. items.Select(ToAdminDto)], total, page, PageSize);
    }

    [HttpPatch("bookings/{id:int}")]
    public async Task<ActionResult<AdminBookingDto>> UpdateBooking(int id, UpdateBookingRequest request, CancellationToken ct)
    {
        var booking = await db.Bookings.Include(b => b.ServiceOption!).ThenInclude(o => o.ApplianceService)
            .SingleOrDefaultAsync(b => b.Id == id, ct);
        if (booking is null) return NotFound();
        booking.Technician = string.IsNullOrWhiteSpace(request.Technician) ? null : request.Technician.Trim();
        await bookings.ChangeStatusAsync(booking, request.Status, ct);
        return ToAdminDto(booking);
    }

    [HttpGet("enquiries")]
    public Task<List<Enquiry>> Enquiries(CancellationToken ct) => db.Enquiries.AsNoTracking()
        .OrderBy(e => e.Handled).ThenByDescending(e => e.Id).Take(200).ToListAsync(ct);

    [HttpPatch("enquiries/{id:int}")]
    public async Task<IActionResult> UpdateEnquiry(int id, UpdateEnquiryRequest request, CancellationToken ct)
    {
        var changed = await db.Enquiries.Where(e => e.Id == id)
            .ExecuteUpdateAsync(s => s.SetProperty(e => e.Handled, request.Handled), ct);
        return changed == 0 ? NotFound() : NoContent();
    }

    private static AdminBookingDto ToAdminDto(Booking b) => new(b.Id, b.Reference, b.ServiceOption!.ApplianceService!.Name,
        b.ServiceOption.Name, b.PriceInr, b.VisitDate, BookingService.SlotLabel(b.SlotStartHour), b.Status, b.Technician,
        b.CustomerName, b.Phone, b.Address, b.Pincode, b.Notes, b.CreatedAtUtc, BookingService.NextStatuses(b.Status));
}
