using HomeService.Api.Data;
using HomeService.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HomeService.Api.Controllers;

[ApiController, Route("api/services")]
public class ServicesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public Task<List<ServiceDto>> GetAll(CancellationToken ct) => db.Services.AsNoTracking()
        .OrderBy(s => s.Id)
        .Select(s => new ServiceDto(s.Slug, s.Name, s.Summary,
            s.Options.OrderBy(o => o.Id)
                .Select(o => new OptionDto(o.Id, o.Name, o.Includes, o.PriceInr, o.Minutes)).ToList()))
        .ToListAsync(ct);
}
