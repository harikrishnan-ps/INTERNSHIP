using InternshipPortal.Data;
using InternshipPortal.Models;
using Microsoft.EntityFrameworkCore;

namespace InternshipPortal.Data.Seeders;

public static class AdminSeeder
{
    public static async Task SeedAsync(AppDbContext context, IConfiguration configuration, ILogger logger)
    {
        if (await context.Admins.AnyAsync())
            return;

        var defaultAdmin = new Admin
        {
            Name = "Super Admin",
            Email = configuration["DefaultAdmin:Email"] ?? "admin@internshipportal.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(
                configuration["DefaultAdmin:Password"] ?? "Admin@123"),
            CreatedAt = DateTime.UtcNow
        };

        context.Admins.Add(defaultAdmin);
        await context.SaveChangesAsync();

        // Seed a default feedback setting (closed by default)
        if (!await context.FeedbackSettings.AnyAsync())
        {
            context.FeedbackSettings.Add(new FeedbackSetting
            {
                IsOpen = false,
                UpdatedAt = DateTime.UtcNow
            });
            await context.SaveChangesAsync();
        }

        logger.LogInformation("✅ Default admin seeded: {Email}", defaultAdmin.Email);
    }
}
