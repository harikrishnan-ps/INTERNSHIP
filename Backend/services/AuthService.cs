using InternshipPortal.Data;
using InternshipPortal.DTOs.Auth;
using InternshipPortal.Models;
using InternshipPortal.Utils;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;

namespace InternshipPortal.Services;

public interface IAuthService
{
    Task<(bool success, string message)> RegisterStudentAsync(RegisterDto dto);
    Task<(bool success, string message)> VerifyOtpAsync(OtpVerifyDto dto, string purpose = "verify");
    Task<(bool success, string message, AuthResponseDto? data)> LoginAsync(LoginDto dto);
    Task<(bool success, string message)> ForgotPasswordAsync(ForgotPasswordDto dto);
    Task<(bool success, string message)> ResetPasswordAsync(ResetPasswordDto dto);
    Task<(bool success, string message)> ResendOtpAsync(ResendOtpDto dto);
}

public class AuthService : IAuthService
{
    private readonly AppDbContext _db;
    private readonly IEmailService _emailService;
    private readonly JwtHelper _jwtHelper;
    private readonly IConfiguration _configuration;
    private readonly ILogger<AuthService> _logger;

    public AuthService(
        AppDbContext db,
        IEmailService emailService,
        JwtHelper jwtHelper,
        IConfiguration configuration,
        ILogger<AuthService> logger)
    {
        _db = db;
        _emailService = emailService;
        _jwtHelper = jwtHelper;
        _configuration = configuration;
        _logger = logger;
    }

    public async Task<(bool success, string message)> RegisterStudentAsync(RegisterDto dto)
    {
        // Check if email already exists in students or admins
        if (await _db.Students.AnyAsync(s => s.Email == dto.Email.ToLower()))
            return (false, "An account with this email already exists.");

        var student = new Student
        {
            Name          = dto.Name.Trim(),
            Email         = dto.Email.ToLower().Trim(),
            PasswordHash  = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            College       = dto.College?.Trim(),
            Cgpa          = dto.Cgpa,
            BacklogCount  = dto.BacklogCount,
            Skills        = JsonSerializer.Serialize(dto.Skills),
            IsVerified    = false,
            CreatedAt     = DateTime.UtcNow
        };

        _db.Students.Add(student);
        await _db.SaveChangesAsync();

        // Generate and send OTP
        await GenerateAndSendOtpAsync(student.Email, student.Name, "verify");

        _logger.LogInformation("Student registered: {Email}", student.Email);
        return (true, "Registration successful. Please check your email to verify your account.");
    }

    public async Task<(bool success, string message)> VerifyOtpAsync(OtpVerifyDto dto, string purpose = "verify")
    {
        var email = dto.Email.ToLower().Trim();
        var otp = await _db.OtpVerifications
            .Where(o => o.Email == email && o.OtpCode == dto.OtpCode && !o.IsUsed)
            .OrderByDescending(o => o.CreatedAt)
            .FirstOrDefaultAsync();

        if (otp == null)
            return (false, "Invalid OTP code.");

        if (!OtpHelper.IsValid(otp.ExpiresAt, otp.IsUsed))
            return (false, "OTP has expired. Please request a new one.");

        // Mark OTP as used
        otp.IsUsed = true;
        await _db.SaveChangesAsync();

        if (purpose == "verify")
        {
            var student = await _db.Students.FirstOrDefaultAsync(s => s.Email == email);
            if (student == null) return (false, "Account not found.");
            student.IsVerified = true;
            await _db.SaveChangesAsync();
        }

        return (true, purpose == "verify"
            ? "Email verified successfully. You can now log in."
            : "OTP verified successfully.");
    }

    public async Task<(bool success, string message, AuthResponseDto? data)> LoginAsync(LoginDto dto)
    {
        var email = dto.Email.ToLower().Trim();

        if (dto.Role.ToLower() == "admin")
        {
            var admin = await _db.Admins.FirstOrDefaultAsync(a => a.Email == email);
            if (admin == null || !BCrypt.Net.BCrypt.Verify(dto.Password, admin.PasswordHash))
                return (false, "Invalid email or password.", null);

            var token = _jwtHelper.GenerateToken(admin.Id, admin.Email, "admin", admin.Name);
            return (true, "Login successful.", new AuthResponseDto
            {
                Token  = token,
                Role   = "admin",
                UserId = admin.Id,
                Name   = admin.Name,
                Email  = admin.Email
            });
        }
        else
        {
            var student = await _db.Students.FirstOrDefaultAsync(s => s.Email == email);
            if (student == null || !BCrypt.Net.BCrypt.Verify(dto.Password, student.PasswordHash))
                return (false, "Invalid email or password.", null);

            if (!student.IsVerified)
                return (false, "Please verify your email before logging in.", null);

            var token = _jwtHelper.GenerateToken(student.Id, student.Email, "student", student.Name);
            return (true, "Login successful.", new AuthResponseDto
            {
                Token  = token,
                Role   = "student",
                UserId = student.Id,
                Name   = student.Name,
                Email  = student.Email
            });
        }
    }

    public async Task<(bool success, string message)> ForgotPasswordAsync(ForgotPasswordDto dto)
    {
        var email = dto.Email.ToLower().Trim();
        var student = await _db.Students.FirstOrDefaultAsync(s => s.Email == email);
        if (student == null)
        {
            // Return success even if not found to prevent email enumeration
            return (true, "If this email is registered, you will receive a password reset OTP.");
        }

        await GenerateAndSendOtpAsync(email, student.Name, "reset");
        return (true, "If this email is registered, you will receive a password reset OTP.");
    }

    public async Task<(bool success, string message)> ResetPasswordAsync(ResetPasswordDto dto)
    {
        var email = dto.Email.ToLower().Trim();

        // Reuse OTP verification logic
        var verifyResult = await VerifyOtpAsync(new OtpVerifyDto
        {
            Email   = email,
            OtpCode = dto.OtpCode
        }, purpose: "reset");

        if (!verifyResult.success)
            return verifyResult;

        var student = await _db.Students.FirstOrDefaultAsync(s => s.Email == email);
        if (student == null)
            return (false, "Account not found.");

        student.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
        await _db.SaveChangesAsync();

        _logger.LogInformation("Password reset for: {Email}", email);
        return (true, "Password reset successfully. You can now log in with your new password.");
    }

    public async Task<(bool success, string message)> ResendOtpAsync(ResendOtpDto dto)
    {
        var email = dto.Email.ToLower().Trim();
        var student = await _db.Students.FirstOrDefaultAsync(s => s.Email == email);
        if (student == null)
            return (false, "Account not found.");

        if (student.IsVerified)
            return (false, "Email is already verified.");

        await GenerateAndSendOtpAsync(email, student.Name, "verify");
        return (true, "A new OTP has been sent to your email.");
    }

    // ─── Private Helpers ──────────────────────────────────────────────────────

    private async Task GenerateAndSendOtpAsync(string email, string name, string purpose)
    {
        var expiryMinutes = int.TryParse(_configuration["Otp:ExpiryMinutes"], out var m) ? m : 10;

        var otp = new OtpVerification
        {
            Email     = email,
            OtpCode   = OtpHelper.GenerateOtp(),
            ExpiresAt = DateTime.UtcNow.AddMinutes(expiryMinutes),
            IsUsed    = false,
            CreatedAt = DateTime.UtcNow
        };

        _db.OtpVerifications.Add(otp);
        await _db.SaveChangesAsync();

        await _emailService.SendOtpEmailAsync(email, name, otp.OtpCode, purpose);
    }
}
