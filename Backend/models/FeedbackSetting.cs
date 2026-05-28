using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace InternshipPortal.Models;

[Table("feedback_settings")]
public class FeedbackSetting
{
    [Key]
    [Column("id")]
    public int Id { get; set; }

    [Column("is_open")]
    public bool IsOpen { get; set; } = false;

    [Column("updated_at")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
