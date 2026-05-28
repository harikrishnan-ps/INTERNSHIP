using InternshipPortal.DTOs.Material;
using InternshipPortal.Services;
using InternshipPortal.Utils;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace InternshipPortal.Controllers;

/// <summary>Study material management — upload files, add links, and download materials.</summary>
[ApiController]
[Route("api/materials")]
[Authorize]
[Produces("application/json")]
public class MaterialController : ControllerBase
{
    private readonly IMaterialService _materialService;
    private readonly IFileUploadService _fileUploadService;

    public MaterialController(IMaterialService materialService, IFileUploadService fileUploadService)
    {
        _materialService   = materialService;
        _fileUploadService = fileUploadService;
    }

    /// <summary>List all study materials (students and admins).</summary>
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var materials = await _materialService.GetAllAsync();
        return Ok(ApiResponse<object>.Ok(materials));
    }

    /// <summary>Get a single study material by ID.</summary>
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var material = await _materialService.GetByIdAsync(id);
        if (material == null) return NotFound(ApiResponse.Fail("Material not found."));
        return Ok(ApiResponse<MaterialResponseDto>.Ok(material));
    }

    /// <summary>Upload a study material file (admin only). Stored in uploads/materials/.</summary>
    [HttpPost]
    [Authorize(Roles = "admin")]
    [RequestSizeLimit(10_485_760)]
    public async Task<IActionResult> UploadFile([FromForm] CreateMaterialDto dto, IFormFile file)
    {
        if (!ModelState.IsValid)
            return BadRequest(ApiResponse.Fail("Validation failed.", ModelState));

        if (file == null) return BadRequest(ApiResponse.Fail("No file provided."));

        var adminId = JwtHelper.GetUserId(User);
        var filePath = await _fileUploadService.UploadStudyMaterialAsync(file);
        var (success, message, data) = await _materialService.CreateFileAsync(dto, filePath, adminId);

        if (!success)
        {
            _fileUploadService.DeleteFile(filePath);
            return BadRequest(ApiResponse.Fail(message));
        }

        return CreatedAtAction(nameof(GetById), new { id = data!.Id },
            ApiResponse<MaterialResponseDto>.Ok(data, message));
    }

    /// <summary>Add an external resource link (admin only).</summary>
    [HttpPost("link")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> AddLink([FromBody] CreateMaterialLinkDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ApiResponse.Fail("Validation failed.", ModelState));

        var adminId = JwtHelper.GetUserId(User);
        var (success, message, data) = await _materialService.CreateLinkAsync(dto, adminId);

        if (!success) return BadRequest(ApiResponse.Fail(message));

        return CreatedAtAction(nameof(GetById), new { id = data!.Id },
            ApiResponse<MaterialResponseDto>.Ok(data, message));
    }

    /// <summary>Delete a study material and its file from disk (admin only).</summary>
    [HttpDelete("{id:int}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Delete(int id)
    {
        // Get file path before deletion so we can remove it from disk
        var (_, _, filePath) = await _materialService.GetFilePathAsync(id);
        var (success, message) = await _materialService.DeleteAsync(id);

        if (!success) return NotFound(ApiResponse.Fail(message));

        // Remove from disk after DB deletion succeeds
        if (!string.IsNullOrEmpty(filePath))
            _fileUploadService.DeleteFile(filePath);

        return Ok(ApiResponse.Ok(message));
    }

    /// <summary>Download a study material file (students and admins).</summary>
    [HttpGet("{id:int}/download")]
    public async Task<IActionResult> Download(int id)
    {
        var (success, message, filePath) = await _materialService.GetFilePathAsync(id);
        if (!success || filePath == null)
            return NotFound(ApiResponse.Fail(message));

        if (!System.IO.File.Exists(filePath))
            return NotFound(ApiResponse.Fail("The file no longer exists on the server."));

        var fileName = Path.GetFileName(filePath);
        var contentType = GetContentType(filePath);

        return PhysicalFile(
            Path.GetFullPath(filePath),
            contentType,
            fileName);
    }

    private static string GetContentType(string path)
    {
        var ext = Path.GetExtension(path).ToLowerInvariant();
        return ext switch
        {
            ".pdf"  => "application/pdf",
            ".doc"  => "application/msword",
            ".docx" => "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            ".ppt"  => "application/vnd.ms-powerpoint",
            ".pptx" => "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            ".xls"  => "application/vnd.ms-excel",
            ".xlsx" => "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            ".zip"  => "application/zip",
            ".mp4"  => "video/mp4",
            ".png"  => "image/png",
            ".jpg" or ".jpeg" => "image/jpeg",
            _       => "application/octet-stream"
        };
    }
}
