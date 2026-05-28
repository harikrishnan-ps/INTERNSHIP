using InternshipPortal.DTOs.Internship;
using InternshipPortal.Services;
using InternshipPortal.Utils;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace InternshipPortal.Controllers;

/// <summary>Admin-only CRUD endpoints for managing internship listings.</summary>
[ApiController]
[Route("api/internships")]
[Authorize(Roles = "admin")]
[Produces("application/json")]
public class InternshipController : ControllerBase
{
    private readonly IInternshipService _internshipService;

    public InternshipController(IInternshipService internshipService)
    {
        _internshipService = internshipService;
    }

    /// <summary>Get all internships (admin view with application counts).</summary>
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var internships = await _internshipService.GetAllAsync();
        return Ok(ApiResponse<object>.Ok(internships));
    }

    /// <summary>Get a single internship by ID.</summary>
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var internship = await _internshipService.GetByIdAsync(id);
        if (internship == null)
            return NotFound(ApiResponse.Fail("Internship not found."));

        return Ok(ApiResponse<InternshipResponseDto>.Ok(internship));
    }

    /// <summary>Create a new internship listing.</summary>
    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<InternshipResponseDto>), 201)]
    [ProducesResponseType(typeof(ApiResponse), 400)]
    public async Task<IActionResult> Create([FromBody] CreateInternshipDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ApiResponse.Fail("Validation failed.", ModelState));

        var (success, message, data) = await _internshipService.CreateAsync(dto);
        if (!success) return BadRequest(ApiResponse.Fail(message));

        return CreatedAtAction(nameof(GetById), new { id = data!.Id },
            ApiResponse<InternshipResponseDto>.Ok(data, message));
    }

    /// <summary>Update an existing internship (partial update — only provided fields are changed).</summary>
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateInternshipDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ApiResponse.Fail("Validation failed.", ModelState));

        var (success, message) = await _internshipService.UpdateAsync(id, dto);
        return success ? Ok(ApiResponse.Ok(message)) : BadRequest(ApiResponse.Fail(message));
    }

    /// <summary>Delete an internship and all its applications.</summary>
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var (success, message) = await _internshipService.DeleteAsync(id);
        return success ? Ok(ApiResponse.Ok(message)) : NotFound(ApiResponse.Fail(message));
    }
}
