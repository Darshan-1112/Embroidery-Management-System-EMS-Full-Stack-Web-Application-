using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EMS.API.Models;

public class Machine
{
    [Key]
    [MaxLength(20)]
    [Column("id")]
    public string Id { get; set; } = string.Empty;

    [Required]
    [MaxLength(120)]
    [Column("name")]
    public string Name { get; set; } = string.Empty;

    [MaxLength(80)]
    [Column("brand")]
    public string? Brand { get; set; }

    [Column("head_count")]
    public int HeadCount { get; set; } = 1;

    [Required]
    [MaxLength(50)]
    [Column("status")]
    public string Status { get; set; } = "Idle";

    [MaxLength(30)]
    [Column("assigned_job")]
    public string? AssignedJob { get; set; }

    [Column("rpm")]
    public int Rpm { get; set; } = 0;

    [Column("stitch_today")]
    public long StitchToday { get; set; } = 0;

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.Now;

    [Column("updated_at")]
    public DateTime UpdatedAt { get; set; } = DateTime.Now;

    // Navigation properties
    public ICollection<Employee> Employees { get; set; } = new List<Employee>();
    public ICollection<JobOrder> JobOrders { get; set; } = new List<JobOrder>();
    public ICollection<ProductionLog> ProductionLogs { get; set; } = new List<ProductionLog>();
}
