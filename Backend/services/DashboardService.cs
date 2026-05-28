using InternshipPortal.Data;
using InternshipPortal.DTOs.Dashboard;
using InternshipPortal.Models;
using Microsoft.EntityFrameworkCore;

namespace InternshipPortal.Services;

public interface IDashboardService
{
    Task<DashboardStatsDto> GetStatsAsync();
    Task<IEnumerable<InternshipAnalyticsDto>> GetInternshipAnalyticsAsync();
}

public class DashboardService : IDashboardService
{
    private readonly AppDbContext _db;

    public DashboardService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<DashboardStatsDto> GetStatsAsync()
    {
        var totalStudents      = await _db.Students.CountAsync();
        var verifiedStudents   = await _db.Students.CountAsync(s => s.IsVerified);
        var totalInternships   = await _db.Internships.CountAsync();
        var activeInternships  = await _db.Internships.CountAsync(i => i.Status == InternshipStatus.Active);
        var totalApplications  = await _db.Applications.CountAsync();
        var pendingApps        = await _db.Applications.CountAsync(a => a.Status == ApplicationStatus.Pending);
        var acceptedApps       = await _db.Applications.CountAsync(a => a.Status == ApplicationStatus.Accepted);
        var rejectedApps       = await _db.Applications.CountAsync(a => a.Status == ApplicationStatus.Rejected);
        var totalMaterials     = await _db.StudyMaterials.CountAsync();
        var totalFeedbacks     = await _db.Feedbacks.CountAsync();

        return new DashboardStatsDto
        {
            TotalStudents         = totalStudents,
            VerifiedStudents      = verifiedStudents,
            UnverifiedStudents    = totalStudents - verifiedStudents,
            TotalInternships      = totalInternships,
            ActiveInternships     = activeInternships,
            ExpiredInternships    = totalInternships - activeInternships,
            TotalApplications     = totalApplications,
            PendingApplications   = pendingApps,
            AcceptedApplications  = acceptedApps,
            RejectedApplications  = rejectedApps,
            TotalStudyMaterials   = totalMaterials,
            TotalFeedbacks        = totalFeedbacks
        };
    }

    public async Task<IEnumerable<InternshipAnalyticsDto>> GetInternshipAnalyticsAsync()
    {
        var internships = await _db.Internships
            .Include(i => i.Applications)
            .OrderByDescending(i => i.CreatedAt)
            .ToListAsync();

        return internships.Select(i => new InternshipAnalyticsDto
        {
            InternshipId         = i.Id,
            Title                = i.Title,
            Status               = i.Status.ToString(),
            TotalApplications    = i.Applications.Count,
            PendingApplications  = i.Applications.Count(a => a.Status == ApplicationStatus.Pending),
            AcceptedApplications = i.Applications.Count(a => a.Status == ApplicationStatus.Accepted),
            RejectedApplications = i.Applications.Count(a => a.Status == ApplicationStatus.Rejected),
            Openings             = i.Openings,
            Deadline             = i.Deadline
        });
    }
}
