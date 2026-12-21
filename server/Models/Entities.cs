namespace HomeService.Api.Models;

public enum BookingStatus { New, Confirmed, Completed, Cancelled }
public enum EnquiryType { Callback, Partner }

public class ApplianceService
{
    public int Id { get; set; }
    public required string Slug { get; set; }
    public required string Name { get; set; }
    public required string Summary { get; set; }
    public List<ServiceOption> Options { get; set; } = [];
}

public class ServiceOption
{
    public int Id { get; set; }
    public int ApplianceServiceId { get; set; }
    public ApplianceService? ApplianceService { get; set; }
    public required string Name { get; set; }
    public required string Includes { get; set; }
    public int PriceInr { get; set; }
    public int Minutes { get; set; }
}

public class Booking
{
    public int Id { get; set; }
    public required string Reference { get; set; }
    public int ServiceOptionId { get; set; }
    public ServiceOption? ServiceOption { get; set; }
    /// <summary>Price at the time of booking, so later price changes do not alter it.</summary>
    public int PriceInr { get; set; }
    public required string CustomerName { get; set; }
    public required string Phone { get; set; }
    public required string Address { get; set; }
    public required string Pincode { get; set; }
    public string? Notes { get; set; }
    public DateOnly VisitDate { get; set; }
    public int SlotStartHour { get; set; }
    public BookingStatus Status { get; set; }
    public string? Technician { get; set; }
    public DateTime CreatedAtUtc { get; set; }
}

public class Enquiry
{
    public int Id { get; set; }
    public EnquiryType Type { get; set; }
    public required string Name { get; set; }
    public required string Phone { get; set; }
    public string? Message { get; set; }
    public bool Handled { get; set; }
    public DateTime CreatedAtUtc { get; set; }
}
