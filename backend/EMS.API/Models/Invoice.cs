using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EMS.API.Models;

public class Invoice
{
    [Key]
    [MaxLength(30)]
    [Column("id")]
    public string Id { get; set; } = string.Empty;

    [Required]
    [MaxLength(30)]
    [Column("order_id")]
    public string OrderId { get; set; } = string.Empty;

    [Required]
    [MaxLength(180)]
    [Column("client_name")]
    public string ClientName { get; set; } = string.Empty;

    [Required]
    [Column("amount")]
    public decimal Amount { get; set; }

    [MaxLength(50)]
    [Column("status")]
    public string Status { get; set; } = "Unpaid";

    [Required]
    [Column("issued_at")]
    public DateTime IssuedAt { get; set; }

    [Required]
    [Column("due_date")]
    public DateTime DueDate { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.Now;

    // Navigation properties
    [ForeignKey("OrderId")]
    public JobOrder? Order { get; set; }
}
