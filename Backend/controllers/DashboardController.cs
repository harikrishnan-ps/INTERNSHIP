using InternshipPortal.DTOs.Dashboard;
using InternshipPortal.Services;
using InternshipPortal.Utils;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace InternshipPortal.Controllers;

/// <summary>Admin dashboard — aggregated statistics and internship analytics.</summary>
[ApiController]
[Route("api/dashboard")]
[Authorize(Roles = "admin")]
[Produces("application/json")]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _dashboardService;

    public DashboardController(IDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    /// <summary>Get portal-wide aggregated statistics (students, internships, applications, materials, feedback).</summary>
    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
    {
        var stats = await _dashboardService.GetStatsAsync();
        return Ok(ApiResponse<DashboardStatsDto>.Ok(stats));
    }

    /// <summary>Get per-internship analytics with application breakdown (Pending/Accepted/Rejected).</summary>
    [HttpGet("analytics")]
    public async Task<IActionResult> GetAnalytics()
    {
        var analytics = await _dashboardService.GetInternshipAnalyticsAsync();
        return Ok(ApiResponse<object>.Ok(analytics));
    }
}
