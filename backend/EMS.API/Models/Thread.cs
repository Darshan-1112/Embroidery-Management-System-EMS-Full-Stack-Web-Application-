using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EMS.API.Models;

public class Thread
{
    [Key]
    [MaxLength(20)]
    [Column("id")]
    public string Id { get; set; } = string.Empty;

    [Required]
    [MaxLength(40)]
    [Column("color_code")]
    public string ColorCode { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    [Column("color_name")]
    public string ColorName { get; set; } = string.Empty;

    [MaxLength(80)]
    [Column("brand")]
    public string? Brand { get; set; }

    [Column("cones_in_stock")]
    public int ConesInStock { get; set; } = 0;

    [Column("min_stock")]
    public int MinStock { get; set; } = 5;

    [Column("price_per_cone")]
    public decimal PricePerCone { get; set; } = 0;

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.Now;

    [Column("updated_at")]
    public DateTime UpdatedAt { get; set; } = DateTime.Now;

    // Navigation properties
    public ICollection<ThreadTransaction> Transactions { get; set; } = new List<ThreadTransaction>();
}
