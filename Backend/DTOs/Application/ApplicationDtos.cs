using System.ComponentModel.DataAnnotations;

namespace InternshipPortal.DTOs.Application;

public class ApplicationResponseDto
{
    public int Id { get; set; }
    public int StudentId { get; set; }
    public string StudentName { get; set; } = string.Empty;
    public string StudentEmail { get; set; } = string.Empty;
    public int InternshipId { get; set; }
    public string InternshipTitle { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime AppliedAt { get; set; }
}

public class UpdateApplicationStatusDto
{
    [Required(ErrorMessage = "Status is required")]
    [RegularExpression("^(Pending|Accepted|Rejected)$",
        ErrorMessage = "Status must be Pending, Accepted, or Rejected")]
    public string Status { get; set; } = string.Empty;
}
