using InternshipPortal.Data;
using InternshipPortal.DTOs.Application;
using InternshipPortal.Models;
using Microsoft.EntityFrameworkCore;

namespace InternshipPortal.Services;

public interface IApplicationService
{
    Task<IEnumerable<ApplicationResponseDto>> GetAllAsync();
    Task<ApplicationResponseDto?> GetByIdAsync(int id);
    Task<(bool success, string message)> UpdateStatusAsync(int applicationId, UpdateApplicationStatusDto dto);
}

public class ApplicationService : IApplicationService
{
    private readonly AppDbContext _db;
    private readonly IEmailService _emailService;
    private readonly ILogger<ApplicationService> _logger;

    public ApplicationService(AppDbContext db, IEmailService emailService, ILogger<ApplicationService> logger)
    {
        _db = db;
        _emailService = emailService;
        _logger = logger;
    }

    public async Task<IEnumerable<ApplicationResponseDto>> GetAllAsync()
    {
        var apps = await _db.Applications
            .Include(a => a.Student)
            .Include(a => a.Internship)
            .OrderByDescending(a => a.AppliedAt)
            .ToListAsync();

        return apps.Select(MapToDto);
    }

    public async Task<ApplicationResponseDto?> GetByIdAsync(int id)
    {
        var app = await _db.Applications
            .Include(a => a.Student)
            .Include(a => a.Internship)
            .FirstOrDefaultAsync(a => a.Id == id);

        return app == null ? null : MapToDto(app);
    }

    public async Task<(bool success, string message)> UpdateStatusAsync(
        int applicationId, UpdateApplicationStatusDto dto)
    {
        var app = await _db.Applications
            .Include(a => a.Student)
            .Include(a => a.Internship)
            .FirstOrDefaultAsync(a => a.Id == applicationId);

        if (app == null)
            return (false, "Application not found.");

        if (!Enum.TryParse<ApplicationStatus>(dto.Status, true, out var newStatus))
            return (false, "Invalid status value.");

        var oldStatus = app.Status;
        app.Status = newStatus;
        await _db.SaveChangesAsync();

        // Send email notification to student when status changes from Pending
        if (newStatus != ApplicationStatus.Pending && oldStatus != newStatus)
        {
            await _emailService.SendApplicationStatusEmailAsync(
                app.Student.Email,
                app.Student.Name,
                app.Internship.Title,
                newStatus.ToString());
        }

        _logger.LogInformation(
            "Application {Id} status changed: {Old} → {New}", applicationId, oldStatus, newStatus);

        return (true, $"Application status updated to '{newStatus}'.");
    }

    private static ApplicationResponseDto MapToDto(Application a) => new()
    {
        Id               = a.Id,
        StudentId        = a.StudentId,
        StudentName      = a.Student.Name,
        StudentEmail     = a.Student.Email,
        InternshipId     = a.InternshipId,
        InternshipTitle  = a.Internship.Title,
        Status           = a.Status.ToString(),
        AppliedAt        = a.AppliedAt
    };
}
