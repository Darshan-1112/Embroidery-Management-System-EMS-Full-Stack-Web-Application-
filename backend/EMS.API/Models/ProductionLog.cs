using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EMS.API.Models;

public class ProductionLog
{
    [Key]
    [Column("id")]
    public int Id { get; set; }

    [Required]
    [MaxLength(20)]
    [Column("machine_id")]
    public string MachineId { get; set; } = string.Empty;

    [Required]
    [Column("employee_id")]
    public int EmployeeId { get; set; }

    [Required]
    [MaxLength(50)]
    [Column("shift")]
    public string Shift { get; set; } = "Morning";

    [Required]
    [Column("log_date")]
    public DateTime LogDate { get; set; }

    [Column("start_stitch")]
    public long StartStitch { get; set; } = 0;

    [Required]
    [Column("end_stitch")]
    public long EndStitch { get; set; }

    [Column("notes")]
    public string? Notes { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.Now;

    // Navigation properties
    [ForeignKey("MachineId")]
    public Machine? Machine { get; set; }

    [ForeignKey("EmployeeId")]
    public Employee? Employee { get; set; }
}
