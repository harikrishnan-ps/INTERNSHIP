using InternshipPortal.DTOs.Student;
using InternshipPortal.Services;
using InternshipPortal.Utils;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace InternshipPortal.Controllers;

/// <summary>Student profile management, file uploads, internship browsing, and applications.</summary>
[ApiController]
[Route("api/students")]
[Authorize(Roles = "student")]
[Produces("application/json")]
public class StudentController : ControllerBase
{
    private readonly IStudentService _studentService;
    private readonly IFileUploadService _fileUploadService;
    private readonly IMaterialService _materialService;
    private readonly IFeedbackService _feedbackService;

    public StudentController(
        IStudentService studentService,
        IFileUploadService fileUploadService,
        IMaterialService materialService,
        IFeedbackService feedbackService)
    {
        _studentService    = studentService;
        _fileUploadService = fileUploadService;
        _materialService   = materialService;
        _feedbackService   = feedbackService;
    }

    /// <summary>Get the authenticated student's profile.</summary>
    [HttpGet("profile")]
    public async Task<IActionResult> GetProfile()
    {
        var studentId = JwtHelper.GetUserId(User);
        var profile = await _studentService.GetProfileAsync(studentId);
        if (profile == null) return NotFound(ApiResponse.Fail("Student not found."));

        return Ok(ApiResponse<StudentProfileDto>.Ok(profile));
    }

    /// <summary>Update the authenticated student's profile fields.</summary>
    [HttpPut("profile")]
    public async Task<IActionResult> UpdateProfile([FromBody] UpdateStudentDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ApiResponse.Fail("Validation failed.", ModelState));

        var studentId = JwtHelper.GetUserId(User);
        var (success, message) = await _studentService.UpdateProfileAsync(studentId, dto);
        return success ? Ok(ApiResponse.Ok(message)) : BadRequest(ApiResponse.Fail(message));
    }

    /// <summary>Upload or replace the student's resume (PDF/DOC/DOCX, max 10 MB).</summary>
    [HttpPost("upload/resume")]
    [RequestSizeLimit(10_485_760)]
    public async Task<IActionResult> UploadResume(IFormFile file)
    {
        if (file == null) return BadRequest(ApiResponse.Fail("No file provided."));

        var studentId = JwtHelper.GetUserId(User);
        var path = await _fileUploadService.UploadResumeAsync(file);
        var (success, message) = await _studentService.UpdateResumePathAsync(studentId, path);

        return success
            ? Ok(ApiResponse<object>.Ok(new { filePath = path }, message))
            : BadRequest(ApiResponse.Fail(message));
    }

    /// <summary>Upload or replace the student's academic document (PDF/DOC/DOCX, max 10 MB).</summary>
    [HttpPost("upload/document")]
    [RequestSizeLimit(10_485_760)]
    public async Task<IActionResult> UploadAcademicDocument(IFormFile file)
    {
        if (file == null) return BadRequest(ApiResponse.Fail("No file provided."));

        var studentId = JwtHelper.GetUserId(User);
        var path = await _fileUploadService.UploadAcademicDocumentAsync(file);
        var (success, message) = await _studentService.UpdateAcademicDocumentPathAsync(studentId, path);

        return success
            ? Ok(ApiResponse<object>.Ok(new { filePath = path }, message))
            : BadRequest(ApiResponse.Fail(message));
    }

    /// <summary>Get all internships the student is eligible for (CGPA/backlog/deadline/already-applied filtered).</summary>
    [HttpGet("internships")]
    public async Task<IActionResult> GetEligibleInternships()
    {
        var studentId = JwtHelper.GetUserId(User);
        var internships = await _studentService.GetEligibleInternshipsAsync(studentId);
        return Ok(ApiResponse<object>.Ok(internships));
    }

    /// <summary>Apply for a specific internship by its ID.</summary>
    [HttpPost("apply/{internshipId:int}")]
    public async Task<IActionResult> Apply(int internshipId)
    {
        var studentId = JwtHelper.GetUserId(User);
        var (success, message) = await _studentService.ApplyForInternshipAsync(studentId, internshipId);

        return success
            ? Ok(ApiResponse.Ok(message))
            : BadRequest(ApiResponse.Fail(message));
    }

    /// <summary>Get all internship applications submitted by this student.</summary>
    [HttpGet("applications")]
    public async Task<IActionResult> GetMyApplications()
    {
        var studentId = JwtHelper.GetUserId(User);
        var apps = await _studentService.GetMyApplicationsAsync(studentId);
        return Ok(ApiResponse<object>.Ok(apps));
    }

    /// <summary>Get all available study materials.</summary>
    [HttpGet("materials")]
    public async Task<IActionResult> GetMaterials()
    {
        var materials = await _materialService.GetAllAsync();
        return Ok(ApiResponse<object>.Ok(materials));
    }

    /// <summary>Submit feedback (only allowed when the feedback form is open).</summary>
    [HttpPost("feedback")]
    public async Task<IActionResult> SubmitFeedback([FromBody] DTOs.Feedback.SubmitFeedbackDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ApiResponse.Fail("Validation failed.", ModelState));

        var studentId = JwtHelper.GetUserId(User);
        var (success, message) = await _feedbackService.SubmitFeedbackAsync(studentId, dto);

        return success ? Ok(ApiResponse.Ok(message)) : BadRequest(ApiResponse.Fail(message));
    }

    /// <summary>Get current feedback form open/close status.</summary>
    [HttpGet("feedback/status")]
    public async Task<IActionResult> GetFeedbackStatus()
    {
        var setting = await _feedbackService.GetSettingAsync();
        return Ok(ApiResponse<object>.Ok(setting));
    }
}
