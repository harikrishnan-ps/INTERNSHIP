using System.ComponentModel.DataAnnotations;

namespace InternshipPortal.DTOs.Feedback;

public class SubmitFeedbackDto
{
    [Required(ErrorMessage = "Feedback message is required")]
    [MinLength(10, ErrorMessage = "Feedback must be at least 10 characters")]
    public string FeedbackMessage { get; set; } = string.Empty;
}

public class FeedbackResponseDto
{
    public int Id { get; set; }
    public int StudentId { get; set; }
    public string StudentName { get; set; } = string.Empty;
    public string StudentEmail { get; set; } = string.Empty;
    public string FeedbackMessage { get; set; } = string.Empty;
    public DateTime SubmittedAt { get; set; }
}

public class FeedbackSettingDto
{
    public bool IsOpen { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class UpdateFeedbackSettingDto
{
    [Required]
    public bool IsOpen { get; set; }
}
