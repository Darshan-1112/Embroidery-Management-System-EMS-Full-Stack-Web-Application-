using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EMS.API.Models;

public class Design
{
    [Key]
    [MaxLength(20)]
    [Column("id")]
    public string Id { get; set; } = string.Empty;

    [Required]
    [MaxLength(180)]
    [Column("name")]
    public string Name { get; set; } = string.Empty;

    [Column("category")]
    [MaxLength(50)]
    public string Category { get; set; } = "Other";

    [Required]
    [Column("total_stitches")]
    public long TotalStitches { get; set; }

    [Column("num_colors")]
    public int NumColors { get; set; } = 1;

    [MaxLength(10)]
    [Column("thumb_emoji")]
    public string ThumbEmoji { get; set; } = "🎨";

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.Now;

    [Column("updated_at")]
    public DateTime UpdatedAt { get; set; } = DateTime.Now;

    // Navigation properties
    public ICollection<JobOrder> JobOrders { get; set; } = new List<JobOrder>();
}
