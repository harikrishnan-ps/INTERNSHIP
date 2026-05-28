using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace InternshipPortal.Models;

public enum InternshipStatus
{
    Active,
    Expired
}

[Table("internships")]
public class Internship
{
    [Key]
    [Column("id")]
    public int Id { get; set; }

    [Required]
    [MaxLength(255)]
    [Column("title")]
    public string Title { get; set; } = string.Empty;

    [Column("description", TypeName = "text")]
    public string Description { get; set; } = string.Empty;

    /// <summary>Stored as JSON array string e.g. ["Java","Spring Boot"]</summary>
    [Column("required_skills", TypeName = "json")]
    public string RequiredSkills { get; set; } = "[]";

    [Column("minimum_cgpa")]
    [Range(0.0, 10.0)]
    public decimal MinimumCgpa { get; set; } = 0;

    [Column("maximum_backlogs")]
    public int MaximumBacklogs { get; set; } = 0;

    [Required]
    [Column("deadline")]
    public DateTime Deadline { get; set; }

    [Column("openings")]
    public int Openings { get; set; } = 1;

    [Column("status")]
    public InternshipStatus Status { get; set; } = InternshipStatus.Active;

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public ICollection<Application> Applications { get; set; } = new List<Application>();
}
