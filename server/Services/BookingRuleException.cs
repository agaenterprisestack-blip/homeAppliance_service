using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace HomeService.Api.Services;

/// <summary>A business rule was broken. Field is the request property the message belongs to.</summary>
public class BookingRuleException(string field, string message) : Exception(message)
{
    public string Field { get; } = field;
}

/// <summary>Returns broken business rules in the same 400 format as model validation errors.</summary>
public class BookingRuleExceptionFilter : IExceptionFilter
{
    public void OnException(ExceptionContext context)
    {
        if (context.Exception is not BookingRuleException ex) return;
        context.Result = new BadRequestObjectResult(
            new ValidationProblemDetails(new Dictionary<string, string[]> { [ex.Field] = [ex.Message] }));
        context.ExceptionHandled = true;
    }
}
