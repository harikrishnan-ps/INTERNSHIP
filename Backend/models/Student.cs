using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace InternshipPortal.Models;

[Table("students")]
public class Student
{
    [Key]
    [Column("id")]
    public int Id { get; set; }

    [Required]
    [MaxLength(150)]
    [Column("name")]
    public string Name { get; set; } = string.Empty;

    [Required]
    [MaxLength(255)]
    [Column("email")]
    public string Email { get; set; } = string.Empty;

    [Required]
    [Column("password_hash")]
    public string PasswordHash { get; set; } = string.Empty;

    [MaxLength(255)]
    [Column("college")]
    public string? College { get; set; }

    [Column("cgpa")]
    [Range(0.0, 10.0)]
    public decimal Cgpa { get; set; } = 0;

    [Column("backlog_count")]
    public int BacklogCount { get; set; } = 0;

    /// <summary>Stored as JSON array string e.g. ["C#","MySQL"]</summary>
    [Column("skills", TypeName = "json")]
    public string Skills { get; set; } = "[]";

    [MaxLength(500)]
    [Column("resume_path")]
    public string? ResumePath { get; set; }

    [MaxLength(500)]
    [Column("academic_document_path")]
    public string? AcademicDocumentPath { get; set; }

    [Column("is_verified")]
    public bool IsVerified { get; set; } = false;

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public ICollection<Application> Applications { get; set; } = new List<Application>();
    public ICollection<Feedback> Feedbacks { get; set; } = new List<Feedback>();
}
