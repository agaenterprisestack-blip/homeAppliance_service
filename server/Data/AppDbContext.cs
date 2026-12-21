using HomeService.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace HomeService.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<ApplianceService> Services => Set<ApplianceService>();
    public DbSet<ServiceOption> ServiceOptions => Set<ServiceOption>();
    public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<Enquiry> Enquiries => Set<Enquiry>();

    protected override void ConfigureConventions(ModelConfigurationBuilder builder) =>
        builder.Properties<DateTime>().HaveConversion<UtcConverter>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.Entity<ApplianceService>().HasIndex(s => s.Slug).IsUnique();
        model.Entity<Booking>(b =>
        {
            b.HasIndex(x => x.Reference).IsUnique();
            b.HasIndex(x => new { x.VisitDate, x.SlotStartHour });
            b.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
            b.HasOne(x => x.ServiceOption).WithMany().OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<Enquiry>().Property(x => x.Type).HasConversion<string>().HasMaxLength(20);
    }

    /// <summary>SQLite drops DateTimeKind, so mark values as UTC when they are read back.</summary>
    public class UtcConverter() : ValueConverter<DateTime, DateTime>(
        v => v, v => DateTime.SpecifyKind(v, DateTimeKind.Utc));
}
