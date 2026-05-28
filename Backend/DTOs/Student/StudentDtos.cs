using System.ComponentModel.DataAnnotations;

namespace InternshipPortal.DTOs.Student;

public class StudentProfileDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? College { get; set; }
    public decimal Cgpa { get; set; }
    public int BacklogCount { get; set; }
    public List<string> Skills { get; set; } = new();
    public string? ResumePath { get; set; }
    public string? AcademicDocumentPath { get; set; }
    public bool IsVerified { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class UpdateStudentDto
{
    [MaxLength(150)]
    public string? Name { get; set; }

    [MaxLength(255)]
    public string? College { get; set; }

    [Range(0.0, 10.0, ErrorMessage = "CGPA must be between 0 and 10")]
    public decimal? Cgpa { get; set; }

    [Range(0, 100)]
    public int? BacklogCount { get; set; }

    public List<string>? Skills { get; set; }
}

public class StudentSummaryDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? College { get; set; }
    public decimal Cgpa { get; set; }
    public int BacklogCount { get; set; }
    public bool IsVerified { get; set; }
    public DateTime CreatedAt { get; set; }
}
