using System.ComponentModel.DataAnnotations;

namespace InternshipPortal.DTOs.Material;

public class CreateMaterialDto
{
    [Required(ErrorMessage = "Title is required")]
    [MaxLength(255)]
    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }
}

public class CreateMaterialLinkDto
{
    [Required(ErrorMessage = "Title is required")]
    [MaxLength(255)]
    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    [Required(ErrorMessage = "Link URL is required")]
    [Url(ErrorMessage = "Invalid URL format")]
    public string LinkUrl { get; set; } = string.Empty;
}

public class MaterialResponseDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? FilePath { get; set; }
    public string? LinkUrl { get; set; }
    public string Type { get; set; } = string.Empty; // "file" | "link"
    public int UploadedBy { get; set; }
    public string UploadedByName { get; set; } = string.Empty;
    public DateTime UploadedAt { get; set; }
}
