using System.Text.RegularExpressions;

namespace HomeService.Api.Services;

public static partial class PhoneNumber
{
    /// <summary>Accepts 98765 43210, 098765-43210 or +91 98765 43210 and returns the 10 digits, or null if invalid.</summary>
    public static string? Normalize(string input)
    {
        var match = IndianMobile().Match(Separators().Replace(input, ""));
        return match.Success ? match.Groups[1].Value : null;
    }

    [GeneratedRegex(@"[\s\-()]")]
    private static partial Regex Separators();

    [GeneratedRegex(@"^(?:\+?91|0)?([6-9][0-9]{9})\z")]
    private static partial Regex IndianMobile();
}
