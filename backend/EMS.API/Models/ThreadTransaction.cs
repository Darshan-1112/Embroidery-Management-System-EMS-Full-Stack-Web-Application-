using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EMS.API.Models;

public class ThreadTransaction
{
    [Key]
    [Column("id")]
    public int Id { get; set; }

    [Required]
    [MaxLength(20)]
    [Column("thread_id")]
    public string ThreadId { get; set; } = string.Empty;

    [Required]
    [Column("change_qty")]
    public int ChangeQty { get; set; }

    [MaxLength(200)]
    [Column("reason")]
    public string? Reason { get; set; }

    [Column("done_by")]
    public int? DoneBy { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.Now;

    // Navigation properties
    [ForeignKey("ThreadId")]
    public Models.Thread? Thread { get; set; }

    [ForeignKey("DoneBy")]
    public Employee? Employee { get; set; }
}
