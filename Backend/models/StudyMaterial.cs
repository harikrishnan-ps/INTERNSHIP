using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace InternshipPortal.Models;

[Table("study_materials")]
public class StudyMaterial
{
    [Key]
    [Column("id")]
    public int Id { get; set; }

    [Required]
    [MaxLength(255)]
    [Column("title")]
    public string Title { get; set; } = string.Empty;

    [Column("description", TypeName = "text")]
    public string? Description { get; set; }

    /// <summary>Local relative path e.g. uploads/materials/java_basics.pdf (null if link-only)</summary>
    [MaxLength(500)]
    [Column("file_path")]
    public string? FilePath { get; set; }

    /// <summary>External URL for link-based resources (null if file-only)</summary>
    [MaxLength(1000)]
    [Column("link_url")]
    public string? LinkUrl { get; set; }

    [Required]
    [Column("uploaded_by")]
    public int UploadedBy { get; set; }

    [Column("uploaded_at")]
    public DateTime UploadedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    [ForeignKey("UploadedBy")]
    public Admin UploadedByAdmin { get; set; } = null!;
}
