using System.ComponentModel.DataAnnotations;

namespace HomeService.Api.Models;

public record OptionDto(int Id, string Name, string Includes, int PriceInr, int Minutes);
public record ServiceDto(string Slug, string Name, string Summary, IReadOnlyList<OptionDto> Options);
public record SlotDto(int StartHour, string Label, bool Available);

public record BookingDto(
    string Reference, string Service, string Option, int PriceInr, DateOnly VisitDate,
    string Slot, BookingStatus Status, string? Technician, bool CanCancel);

public record AdminBookingDto(
    int Id, string Reference, string Service, string Option, int PriceInr, DateOnly VisitDate, string Slot,
    BookingStatus Status, string? Technician, string CustomerName, string Phone, string Address,
    string Pincode, string? Notes, DateTime CreatedAtUtc, IReadOnlyList<BookingStatus> NextStatuses);

public record AdminBookingPage(IReadOnlyList<AdminBookingDto> Items, int Total, int Page, int PageSize);

public class CreateBookingRequest
{
    [Range(1, int.MaxValue, ErrorMessage = "Choose a service.")]
    public int ServiceOptionId { get; init; }

    [Required(ErrorMessage = "Enter your name."), StringLength(80)]
    public string CustomerName { get; init; } = "";

    [Required(ErrorMessage = "Enter your mobile number."), StringLength(20)]
    public string Phone { get; init; } = "";

    [Required(ErrorMessage = "Enter the address for the visit."), StringLength(300)]
    public string Address { get; init; } = "";

    [Required(ErrorMessage = "Enter your pincode.")]
    [RegularExpression(@"^600[0-9]{3}$", ErrorMessage = "Enter a Chennai pincode, such as 600042.")]
    public string Pincode { get; init; } = "";

    [StringLength(500)]
    public string? Notes { get; init; }

    public DateOnly VisitDate { get; init; }
    public int SlotStartHour { get; init; }
}

public class BookingLookupRequest
{
    [Required(ErrorMessage = "Enter your booking reference."), StringLength(20)]
    public string Reference { get; init; } = "";

    [Required(ErrorMessage = "Enter the mobile number used for the booking."), StringLength(20)]
    public string Phone { get; init; } = "";
}

public class CreateEnquiryRequest
{
    [EnumDataType(typeof(EnquiryType))]
    public EnquiryType Type { get; init; }

    [Required(ErrorMessage = "Enter your name."), StringLength(80)]
    public string Name { get; init; } = "";

    [Required(ErrorMessage = "Enter your mobile number."), StringLength(20)]
    public string Phone { get; init; } = "";

    [StringLength(500)]
    public string? Message { get; init; }
}

public class UpdateBookingRequest
{
    [EnumDataType(typeof(BookingStatus))]
    public BookingStatus Status { get; init; }

    [StringLength(80)]
    public string? Technician { get; init; }
}

public class UpdateEnquiryRequest
{
    public bool Handled { get; init; }
}

public class LoginRequest
{
    [Required(ErrorMessage = "Enter the password."), StringLength(200)]
    public string Password { get; init; } = "";
}
