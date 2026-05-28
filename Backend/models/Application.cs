using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace InternshipPortal.Models;

public enum ApplicationStatus
{
    Pending,
    Accepted,
    Rejected
}

[Table("applications")]
public class Application
{
    [Key]
    [Column("id")]
    public int Id { get; set; }

    [Required]
    [Column("student_id")]
    public int StudentId { get; set; }

    [Required]
    [Column("internship_id")]
    public int InternshipId { get; set; }

    [Column("status")]
    public ApplicationStatus Status { get; set; } = ApplicationStatus.Pending;

    [Column("applied_at")]
    public DateTime AppliedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    [ForeignKey("StudentId")]
    public Student Student { get; set; } = null!;

    [ForeignKey("InternshipId")]
    public Internship Internship { get; set; } = null!;
}
