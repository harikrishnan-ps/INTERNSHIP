using InternshipPortal.DTOs.Application;
using InternshipPortal.Services;
using InternshipPortal.Utils;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace InternshipPortal.Controllers;

/// <summary>Admin endpoints to view and manage internship applications.</summary>
[ApiController]
[Route("api/applications")]
[Authorize(Roles = "admin")]
[Produces("application/json")]
public class ApplicationController : ControllerBase
{
    private readonly IApplicationService _applicationService;

    public ApplicationController(IApplicationService applicationService)
    {
        _applicationService = applicationService;
    }

    /// <summary>Get all applications across all internships.</summary>
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var apps = await _applicationService.GetAllAsync();
        return Ok(ApiResponse<object>.Ok(apps));
    }

    /// <summary>Get a single application by ID.</summary>
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var app = await _applicationService.GetByIdAsync(id);
        if (app == null)
            return NotFound(ApiResponse.Fail("Application not found."));

        return Ok(ApiResponse<ApplicationResponseDto>.Ok(app));
    }

    /// <summary>Update application status (Pending → Accepted or Rejected). Triggers student email notification.</summary>
    [HttpPut("{id:int}/status")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateApplicationStatusDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ApiResponse.Fail("Validation failed.", ModelState));

        var (success, message) = await _applicationService.UpdateStatusAsync(id, dto);
        return success ? Ok(ApiResponse.Ok(message)) : BadRequest(ApiResponse.Fail(message));
    }
}
