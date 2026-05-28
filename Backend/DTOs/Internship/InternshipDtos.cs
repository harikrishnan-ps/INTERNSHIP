using System.ComponentModel.DataAnnotations;

namespace InternshipPortal.DTOs.Internship;

public class CreateInternshipDto
{
    [Required(ErrorMessage = "Title is required")]
    [MaxLength(255)]
    public string Title { get; set; } = string.Empty;

    [Required(ErrorMessage = "Description is required")]
    public string Description { get; set; } = string.Empty;

    public List<string> RequiredSkills { get; set; } = new();

    [Range(0.0, 10.0)]
    public decimal MinimumCgpa { get; set; } = 0;

    [Range(0, 100)]
    public int MaximumBacklogs { get; set; } = 0;

    [Required(ErrorMessage = "Deadline is required")]
    public DateTime Deadline { get; set; }

    [Range(1, 1000)]
    public int Openings { get; set; } = 1;
}

public class UpdateInternshipDto
{
    [MaxLength(255)]
    public string? Title { get; set; }

    public string? Description { get; set; }

    public List<string>? RequiredSkills { get; set; }

    [Range(0.0, 10.0)]
    public decimal? MinimumCgpa { get; set; }

    [Range(0, 100)]
    public int? MaximumBacklogs { get; set; }

    public DateTime? Deadline { get; set; }

    [Range(1, 1000)]
    public int? Openings { get; set; }
}

public class InternshipResponseDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public List<string> RequiredSkills { get; set; } = new();
    public decimal MinimumCgpa { get; set; }
    public int MaximumBacklogs { get; set; }
    public DateTime Deadline { get; set; }
    public int Openings { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public int ApplicationCount { get; set; }
}
