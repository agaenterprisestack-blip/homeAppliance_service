using System.Data;
using System.Security.Cryptography;
using HomeService.Api.Data;
using HomeService.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace HomeService.Api.Services;

public class BookingService(AppDbContext db, TimeProvider clock)
{
    public const int MaxDaysAhead = 30;
    public const int VisitsPerSlot = 3;
    private static readonly int[] SlotHours = [9, 11, 14, 16];
    private static readonly TimeZoneInfo India = TimeZoneInfo.FindSystemTimeZoneById("Asia/Kolkata");

    public static string SlotLabel(int hour) => $"{HourLabel(hour)} to {HourLabel(hour + 2)}";
    private static string HourLabel(int h) => $"{(h > 12 ? h - 12 : h)} {(h < 12 ? "am" : "pm")}";

    public async Task<IReadOnlyList<SlotDto>> GetSlotsAsync(DateOnly date, CancellationToken ct)
    {
        var taken = await db.Bookings
            .Where(b => b.VisitDate == date && b.Status != BookingStatus.Cancelled)
            .GroupBy(b => b.SlotStartHour)
            .Select(g => new { Hour = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Hour, x => x.Count, ct);

        return [.. SlotHours.Select(h => new SlotDto(h, SlotLabel(h),
            IsBookable(date, h) && taken.GetValueOrDefault(h) < VisitsPerSlot))];
    }

    public async Task<Booking> CreateAsync(CreateBookingRequest request, CancellationToken ct)
    {
        var phone = PhoneNumber.Normalize(request.Phone)
            ?? throw new BookingRuleException(nameof(request.Phone), "Enter a 10-digit Indian mobile number.");
        if (!SlotHours.Contains(request.SlotStartHour) || !IsBookable(request.VisitDate, request.SlotStartHour))
            throw new BookingRuleException(nameof(request.SlotStartHour), "That time is not available. Choose another date or time.");

        // A serializable transaction stops two customers taking the last place in a slot.
        await using var tx = await db.Database.BeginTransactionAsync(IsolationLevel.Serializable, ct);

        var option = await db.ServiceOptions.Include(o => o.ApplianceService)
            .SingleOrDefaultAsync(o => o.Id == request.ServiceOptionId, ct)
            ?? throw new BookingRuleException(nameof(request.ServiceOptionId), "Choose a service.");

        var taken = await db.Bookings.CountAsync(b => b.VisitDate == request.VisitDate
            && b.SlotStartHour == request.SlotStartHour && b.Status != BookingStatus.Cancelled, ct);
        if (taken >= VisitsPerSlot)
            throw new BookingRuleException(nameof(request.SlotStartHour), "That time has just been taken. Choose another one.");

        var booking = new Booking
        {
            Reference = "SV-" + RandomNumberGenerator.GetString("23456789ABCDEFGHJKMNPQRSTVWXYZ", 8),
            ServiceOptionId = option.Id,
            ServiceOption = option,
            PriceInr = option.PriceInr,
            CustomerName = request.CustomerName.Trim(),
            Phone = phone,
            Address = request.Address.Trim(),
            Pincode = request.Pincode,
            Notes = string.IsNullOrWhiteSpace(request.Notes) ? null : request.Notes.Trim(),
            VisitDate = request.VisitDate,
            SlotStartHour = request.SlotStartHour,
            Status = BookingStatus.New,
            CreatedAtUtc = clock.GetUtcNow().UtcDateTime
        };
        db.Bookings.Add(booking);
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);
        return booking;
    }

    /// <summary>Needs both the reference and the phone number, so a reference alone reveals nothing.</summary>
    public async Task<Booking?> FindAsync(BookingLookupRequest request, CancellationToken ct)
    {
        var phone = PhoneNumber.Normalize(request.Phone);
        var reference = request.Reference.Trim().ToUpperInvariant();
        return phone is null ? null : await db.Bookings
            .Include(b => b.ServiceOption!).ThenInclude(o => o.ApplianceService)
            .SingleOrDefaultAsync(b => b.Reference == reference && b.Phone == phone, ct);
    }

    public async Task ChangeStatusAsync(Booking booking, BookingStatus next, CancellationToken ct)
    {
        if (next != booking.Status && !NextStatuses(booking.Status).Contains(next))
            throw new BookingRuleException(nameof(UpdateBookingRequest.Status),
                $"A {booking.Status.ToString().ToLowerInvariant()} booking cannot be changed to {next.ToString().ToLowerInvariant()}.");
        booking.Status = next;
        await db.SaveChangesAsync(ct);
    }

    public static IReadOnlyList<BookingStatus> NextStatuses(BookingStatus status) => status switch
    {
        BookingStatus.New => [BookingStatus.Confirmed, BookingStatus.Cancelled],
        BookingStatus.Confirmed => [BookingStatus.Completed, BookingStatus.Cancelled],
        _ => []
    };

    public static BookingDto ToDto(Booking b) => new(b.Reference, b.ServiceOption!.ApplianceService!.Name,
        b.ServiceOption.Name, b.PriceInr, b.VisitDate, SlotLabel(b.SlotStartHour), b.Status, b.Technician,
        NextStatuses(b.Status).Contains(BookingStatus.Cancelled));

    /// <summary>Visits can be booked from now until 30 days ahead, in India time wherever the server runs.</summary>
    private bool IsBookable(DateOnly date, int hour)
    {
        var now = TimeZoneInfo.ConvertTime(clock.GetUtcNow(), India).DateTime;
        var today = DateOnly.FromDateTime(now);
        return date >= today && date <= today.AddDays(MaxDaysAhead) && date.ToDateTime(new TimeOnly(hour, 0)) > now;
    }
}
