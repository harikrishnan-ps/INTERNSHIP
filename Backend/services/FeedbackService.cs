using InternshipPortal.Data;
using InternshipPortal.DTOs.Feedback;
using InternshipPortal.Models;
using Microsoft.EntityFrameworkCore;

namespace InternshipPortal.Services;

public interface IFeedbackService
{
    Task<FeedbackSettingDto> GetSettingAsync();
    Task<(bool success, string message)> UpdateSettingAsync(UpdateFeedbackSettingDto dto);
    Task<IEnumerable<FeedbackResponseDto>> GetAllFeedbackAsync();
    Task<(bool success, string message)> SubmitFeedbackAsync(int studentId, SubmitFeedbackDto dto);
}

public class FeedbackService : IFeedbackService
{
    private readonly AppDbContext _db;

    public FeedbackService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<FeedbackSettingDto> GetSettingAsync()
    {
        var setting = await _db.FeedbackSettings.FirstOrDefaultAsync();
        return new FeedbackSettingDto
        {
            IsOpen    = setting?.IsOpen ?? false,
            UpdatedAt = setting?.UpdatedAt ?? DateTime.UtcNow
        };
    }

    public async Task<(bool success, string message)> UpdateSettingAsync(UpdateFeedbackSettingDto dto)
    {
        var setting = await _db.FeedbackSettings.FirstOrDefaultAsync();
        if (setting == null)
        {
            _db.FeedbackSettings.Add(new FeedbackSetting
            {
                IsOpen    = dto.IsOpen,
                UpdatedAt = DateTime.UtcNow
            });
        }
        else
        {
            setting.IsOpen    = dto.IsOpen;
            setting.UpdatedAt = DateTime.UtcNow;
        }

        await _db.SaveChangesAsync();
        return (true, $"Feedback form is now {(dto.IsOpen ? "open" : "closed")}.");
    }

    public async Task<IEnumerable<FeedbackResponseDto>> GetAllFeedbackAsync()
    {
        var feedbacks = await _db.Feedbacks
            .Include(f => f.Student)
            .OrderByDescending(f => f.SubmittedAt)
            .ToListAsync();

        return feedbacks.Select(f => new FeedbackResponseDto
        {
            Id              = f.Id,
            StudentId       = f.StudentId,
            StudentName     = f.Student.Name,
            StudentEmail    = f.Student.Email,
            FeedbackMessage = f.FeedbackMessage,
            SubmittedAt     = f.SubmittedAt
        });
    }

    public async Task<(bool success, string message)> SubmitFeedbackAsync(int studentId, SubmitFeedbackDto dto)
    {
        var setting = await _db.FeedbackSettings.FirstOrDefaultAsync();
        if (setting == null || !setting.IsOpen)
            return (false, "Feedback form is currently closed.");

        var student = await _db.Students.FindAsync(studentId);
        if (student == null) return (false, "Student not found.");

        _db.Feedbacks.Add(new Feedback
        {
            StudentId       = studentId,
            FeedbackMessage = dto.FeedbackMessage.Trim(),
            SubmittedAt     = DateTime.UtcNow
        });

        await _db.SaveChangesAsync();
        return (true, "Feedback submitted successfully. Thank you!");
    }
}
