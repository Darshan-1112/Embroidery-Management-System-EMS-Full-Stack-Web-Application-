using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EMS.API.Models;

public class JobOrder
{
    [Key]
    [MaxLength(30)]
    [Column("id")]
    public string Id { get; set; } = string.Empty;

    [Required]
    [MaxLength(180)]
    [Column("client_name")]
    public string ClientName { get; set; } = string.Empty;

    [Required]
    [MaxLength(20)]
    [Column("design_id")]
    public string DesignId { get; set; } = string.Empty;

    [MaxLength(20)]
    [Column("machine_id")]
    public string? MachineId { get; set; }

    [Required]
    [Column("target_qty")]
    public int TargetQty { get; set; }

    [Column("completed_qty")]
    public int CompletedQty { get; set; } = 0;

    [Column("rate_per_1k")]
    public decimal RatePer1k { get; set; } = 1.0000m;

    [MaxLength(50)]
    [Column("status")]
    public string Status { get; set; } = "Pending";

    [MaxLength(50)]
    [Column("priority")]
    public string Priority { get; set; } = "Medium";

    [Column("deadline")]
    public DateTime? Deadline { get; set; }

    [Column("notes")]
    public string? Notes { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.Now;

    [Column("updated_at")]
    public DateTime UpdatedAt { get; set; } = DateTime.Now;

    // Navigation properties
    [ForeignKey("DesignId")]
    public Design? Design { get; set; }

    [ForeignKey("MachineId")]
    public Machine? Machine { get; set; }

    public ICollection<Invoice> Invoices { get; set; } = new List<Invoice>();
}
