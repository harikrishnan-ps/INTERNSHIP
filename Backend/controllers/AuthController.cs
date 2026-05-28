using InternshipPortal.DTOs.Auth;
using InternshipPortal.Services;
using InternshipPortal.Utils;
using Microsoft.AspNetCore.Mvc;

namespace InternshipPortal.Controllers;

/// <summary>Handles student registration, login, OTP verification, and password reset.</summary>
[ApiController]
[Route("api/auth")]
[Produces("application/json")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    /// <summary>Register a new student account.</summary>
    [HttpPost("register")]
    [ProducesResponseType(typeof(ApiResponse), 201)]
    [ProducesResponseType(typeof(ApiResponse), 400)]
    public async Task<IActionResult> Register([FromBody] RegisterDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ApiResponse.Fail("Validation failed.", ModelState));

        var (success, message) = await _authService.RegisterStudentAsync(dto);
        return success
            ? StatusCode(201, ApiResponse.Ok(message))
            : BadRequest(ApiResponse.Fail(message));
    }

    /// <summary>Verify email using the OTP sent during registration.</summary>
    [HttpPost("verify-otp")]
    [ProducesResponseType(typeof(ApiResponse), 200)]
    [ProducesResponseType(typeof(ApiResponse), 400)]
    public async Task<IActionResult> VerifyOtp([FromBody] OtpVerifyDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ApiResponse.Fail("Validation failed.", ModelState));

        var (success, message) = await _authService.VerifyOtpAsync(dto, purpose: "verify");
        return success ? Ok(ApiResponse.Ok(message)) : BadRequest(ApiResponse.Fail(message));
    }

    /// <summary>Login as student or admin. Returns JWT token.</summary>
    [HttpPost("login")]
    [ProducesResponseType(typeof(ApiResponse<AuthResponseDto>), 200)]
    [ProducesResponseType(typeof(ApiResponse), 401)]
    public async Task<IActionResult> Login([FromBody] LoginDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ApiResponse.Fail("Validation failed.", ModelState));

        var (success, message, data) = await _authService.LoginAsync(dto);
        if (!success) return Unauthorized(ApiResponse.Fail(message));

        return Ok(ApiResponse<AuthResponseDto>.Ok(data!, message));
    }

    /// <summary>Request a password reset OTP via email.</summary>
    [HttpPost("forgot-password")]
    [ProducesResponseType(typeof(ApiResponse), 200)]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ApiResponse.Fail("Validation failed.", ModelState));

        var (_, message) = await _authService.ForgotPasswordAsync(dto);
        // Always return 200 to prevent email enumeration
        return Ok(ApiResponse.Ok(message));
    }

    /// <summary>Reset password using the OTP received via email.</summary>
    [HttpPost("reset-password")]
    [ProducesResponseType(typeof(ApiResponse), 200)]
    [ProducesResponseType(typeof(ApiResponse), 400)]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ApiResponse.Fail("Validation failed.", ModelState));

        var (success, message) = await _authService.ResetPasswordAsync(dto);
        return success ? Ok(ApiResponse.Ok(message)) : BadRequest(ApiResponse.Fail(message));
    }

    /// <summary>Resend email verification OTP.</summary>
    [HttpPost("resend-otp")]
    [ProducesResponseType(typeof(ApiResponse), 200)]
    [ProducesResponseType(typeof(ApiResponse), 400)]
    public async Task<IActionResult> ResendOtp([FromBody] ResendOtpDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ApiResponse.Fail("Validation failed.", ModelState));

        var (success, message) = await _authService.ResendOtpAsync(dto);
        return success ? Ok(ApiResponse.Ok(message)) : BadRequest(ApiResponse.Fail(message));
    }
}
