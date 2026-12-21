using HomeService.Api.Models;
using HomeService.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace HomeService.Api.Controllers;

[ApiController, Route("api/bookings")]
public class BookingsController(BookingService bookings) : ControllerBase
{
    [HttpGet("slots")]
    public Task<IReadOnlyList<SlotDto>> Slots(DateOnly date, CancellationToken ct) => bookings.GetSlotsAsync(date, ct);

    [HttpPost, EnableRateLimiting("public-forms")]
    public async Task<ActionResult<BookingDto>> Create(CreateBookingRequest request, CancellationToken ct) =>
        StatusCode(StatusCodes.Status201Created, BookingService.ToDto(await bookings.CreateAsync(request, ct)));

    // POST keeps the phone number out of URLs and server logs.
    [HttpPost("track"), EnableRateLimiting("public-forms")]
    public async Task<ActionResult<BookingDto>> Track(BookingLookupRequest request, CancellationToken ct) =>
        await bookings.FindAsync(request, ct) is { } booking ? BookingService.ToDto(booking) : NotFound();

    [HttpPost("cancel"), EnableRateLimiting("public-forms")]
    public async Task<ActionResult<BookingDto>> Cancel(BookingLookupRequest request, CancellationToken ct)
    {
        if (await bookings.FindAsync(request, ct) is not { } booking) return NotFound();
        if (!BookingService.NextStatuses(booking.Status).Contains(BookingStatus.Cancelled))
            throw new BookingRuleException(nameof(request.Reference), "This booking can no longer be cancelled.");
        await bookings.ChangeStatusAsync(booking, BookingStatus.Cancelled, ct);
        return BookingService.ToDto(booking);
    }
}
