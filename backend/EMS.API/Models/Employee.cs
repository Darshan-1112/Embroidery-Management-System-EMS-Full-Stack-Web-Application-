using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EMS.API.Models;

public class Employee
{
    [Key]
    [Column("id")]
    public int Id { get; set; }

    [Required]
    [MaxLength(120)]
    [Column("name")]
    public string Name { get; set; } = string.Empty;

    [Required]
    [MaxLength(180)]
    [Column("email")]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MaxLength(256)]
    [Column("password_hash")]
    public string PasswordHash { get; set; } = string.Empty;

    [Required]
    [MaxLength(50)]
    [Column("role")]
    public string Role { get; set; } = "operator";

    [Required]
    [MaxLength(50)]
    [Column("shift")]
    public string Shift { get; set; } = "Morning";

    [MaxLength(20)]
    [Column("phone")]
    public string? Phone { get; set; }

    [Required]
    [Column("status")]
    public string Status { get; set; } = "active";

    [Column("joined_at")]
    public DateTime JoinedAt { get; set; } = DateTime.Today;

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.Now;

    [Column("updated_at")]
    public DateTime UpdatedAt { get; set; } = DateTime.Now;

    // Navigation properties
    public ICollection<Machine> Machines { get; set; } = new List<Machine>();
    public ICollection<ProductionLog> ProductionLogs { get; set; } = new List<ProductionLog>();
}
