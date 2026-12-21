using HomeService.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace HomeService.Api.Data;

/// <summary>Sample catalogue. Replace the names and prices with real ones before going live.</summary>
public static class SeedData
{
    private const string FaultCheck = "Find the cause and get a quote before any repair";

    public static async Task EnsureAsync(AppDbContext db)
    {
        if (await db.Services.AnyAsync()) return;

        db.Services.AddRange(
            Make("ac", "Air conditioner", "Cooling problems, cleaning, gas refill and installation for split and window units.",
                ("General service", "Filter, coil and drain cleaning with a cooling check", 549, 60),
                ("Deep clean", "Pressure wash of the indoor and outdoor units", 999, 90),
                ("Installation", "Mounting and connecting a split AC; extra pipe charged separately", 1499, 150),
                ("Fault check", FaultCheck, 249, 45)),
            Make("refrigerator", "Refrigerator", "Not cooling, leaking, noisy or icing up, for single door, double door and side-by-side.",
                ("Fault check", FaultCheck, 249, 45),
                ("Gas refill", "Leak test and refill for single or double door models", 1899, 120)),
            Make("washing-machine", "Washing machine", "Not draining, not spinning, shaking or leaking, for top load and front load.",
                ("Fault check", FaultCheck, 249, 45),
                ("Drum clean", "Descaling, filter cleaning and a test cycle", 649, 60),
                ("Installation", "Water inlet, drain and levelling", 399, 45)),
            Make("tv", "Television", "Wall mounting, no picture, no sound and lines on the display, for LED and smart TVs.",
                ("Wall mounting", "Fixing your bracket and TV on a wall, up to 55 inches", 449, 45),
                ("Fault check", FaultCheck, 299, 45)),
            Make("water-purifier", "Water purifier", "Filter changes, slow flow, leaks and installation for RO and UV purifiers.",
                ("General service", "Cleaning, flow check and TDS test; filters charged separately", 399, 45),
                ("Installation", "Wall mounting and inlet connection", 449, 60)),
            Make("water-heater", "Water heater", "No hot water, tripping or leaking, for storage and instant heaters.",
                ("Fault check", FaultCheck, 249, 45),
                ("Descaling", "Tank flush and element cleaning", 699, 75)),
            Make("chimney-hob", "Chimney and hob", "Grease cleaning, weak suction, burner and ignition problems.",
                ("Chimney deep clean", "Filter, hood and motor housing degreased", 999, 90),
                ("Hob service", "Burner cleaning and flame adjustment", 449, 45)),
            Make("microwave", "Microwave oven", "Not heating, sparking, or a turntable or keypad that has stopped working.",
                ("Fault check", FaultCheck, 249, 45)));
        await db.SaveChangesAsync();
    }

    private static ApplianceService Make(string slug, string name, string summary,
        params (string Name, string Includes, int Price, int Minutes)[] options) => new()
        {
            Slug = slug,
            Name = name,
            Summary = summary,
            Options = [.. options.Select(o => new ServiceOption
            {
                Name = o.Name, Includes = o.Includes, PriceInr = o.Price, Minutes = o.Minutes
            })]
        };
}
