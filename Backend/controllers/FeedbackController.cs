using InternshipPortal.DTOs.Feedback;
using InternshipPortal.Services;
using InternshipPortal.Utils;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace InternshipPortal.Controllers;

/// <summary>Feedback form management and submission.</summary>
[ApiController]
[Route("api/feedback")]
[Authorize]
[Produces("application/json")]
public class FeedbackController : ControllerBase
{
    private readonly IFeedbackService _feedbackService;

    public FeedbackController(IFeedbackService feedbackService)
    {
        _feedbackService = feedbackService;
    }

    /// <summary>Get all submitted feedback entries (admin only).</summary>
    [HttpGet]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> GetAll()
    {
        var feedbacks = await _feedbackService.GetAllFeedbackAsync();
        return Ok(ApiResponse<object>.Ok(feedbacks));
    }

    /// <summary>Get current feedback form open/close status (any authenticated user).</summary>
    [HttpGet("settings")]
    public async Task<IActionResult> GetSettings()
    {
        var setting = await _feedbackService.GetSettingAsync();
        return Ok(ApiResponse<FeedbackSettingDto>.Ok(setting));
    }

    /// <summary>Open or close the feedback form (admin only).</summary>
    [HttpPut("settings")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> UpdateSettings([FromBody] UpdateFeedbackSettingDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ApiResponse.Fail("Validation failed.", ModelState));

        var (success, message) = await _feedbackService.UpdateSettingAsync(dto);
        return success ? Ok(ApiResponse.Ok(message)) : BadRequest(ApiResponse.Fail(message));
    }
}
