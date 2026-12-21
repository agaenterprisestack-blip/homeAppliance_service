using HomeService.Api.Data;
using HomeService.Api.Models;
using HomeService.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace HomeService.Api.Controllers;

[ApiController, Route("api/enquiries")]
public class EnquiriesController(AppDbContext db, TimeProvider clock) : ControllerBase
{
    [HttpPost, EnableRateLimiting("public-forms")]
    public async Task<IActionResult> Create(CreateEnquiryRequest request, CancellationToken ct)
    {
        var phone = PhoneNumber.Normalize(request.Phone)
            ?? throw new BookingRuleException(nameof(request.Phone), "Enter a 10-digit Indian mobile number.");
        db.Enquiries.Add(new Enquiry
        {
            Type = request.Type,
            Name = request.Name.Trim(),
            Phone = phone,
            Message = string.IsNullOrWhiteSpace(request.Message) ? null : request.Message.Trim(),
            CreatedAtUtc = clock.GetUtcNow().UtcDateTime
        });
        await db.SaveChangesAsync(ct);
        return StatusCode(StatusCodes.Status201Created);
    }
}
