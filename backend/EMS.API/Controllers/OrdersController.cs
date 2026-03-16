using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using EMS.API.Data;
using EMS.API.DTOs;
using EMS.API.Models;
using EMS.API.Services;

namespace EMS.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    private readonly EmsDbContext _context;
    private readonly IBillingService _billingService;

    public OrdersController(EmsDbContext context, IBillingService billingService)
    {
        _context = context;
        _billingService = billingService;
    }

    [HttpGet]
    public async Task<IActionResult> GetOrders(
        [FromQuery] int page = 1,
        [FromQuery] string? q = null,
        [FromQuery] string? status = null)
    {
        try
        {
            var query = _context.JobOrders.AsQueryable();

            if (!string.IsNullOrEmpty(q))
                query = query.Where(o => o.ClientName.Contains(q) || o.Id.Contains(q));

            if (!string.IsNullOrEmpty(status))
                query = query.Where(o => o.Status == status);

            var total = await query.CountAsync();
            var perPage = 10;
            var orders = await query
                .OrderByDescending(o => o.CreatedAt)
                .Skip((page - 1) * perPage)
                .Take(perPage)
                .Select(o => new
                {
                    o.Id,
                    o.ClientName,
                    o.DesignId,
                    o.MachineId,
                    o.TargetQty,
                    o.CompletedQty,
                    o.RatePer1k,
                    o.Status,
                    o.Priority,
                    o.Deadline,
                    o.Notes,
                    o.CreatedAt,
                    Design = o.Design != null ? new { o.Design.Id, o.Design.Name } : null,
                    Machine = o.Machine != null ? new { o.Machine.Id, o.Machine.Name } : null
                })
                .ToListAsync();

            return Ok(new
            {
                data = orders,
                items = orders,
                total = total,
                page = page,
                perPage = perPage,
                totalPages = (int)Math.Ceiling(total / (double)perPage)
            });
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error in GetOrders: {ex.Message}");
            Console.WriteLine($"Stack trace: {ex.StackTrace}");
            return StatusCode(500, new { message = ex.Message, stackTrace = ex.StackTrace });
        }
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetOrder(string id)
    {
        var order = await _context.JobOrders
            .Include(o => o.Design)
            .Include(o => o.Machine)
            .FirstOrDefaultAsync(o => o.Id == id);

        if (order == null)
            return NotFound();

        return Ok(order);
    }

    [HttpPost]
    public async Task<IActionResult> CreateOrder([FromBody] JobOrder order)
    {
        try
        {
            // Validate machine exists if assigned
            if (!string.IsNullOrEmpty(order.MachineId))
            {
                var machineExists = await _context.Machines.AnyAsync(m => m.Id == order.MachineId);
                if (!machineExists)
                {
                    return BadRequest(new { message = $"Machine '{order.MachineId}' does not exist" });
                }
            }

            var count = await _context.JobOrders.CountAsync();
            order.Id = _billingService.GenerateOrderId(count);
            order.CreatedAt = DateTime.Now;
            order.UpdatedAt = DateTime.Now;

            // Ensure MachineId is not null
            if (string.IsNullOrEmpty(order.MachineId))
            {
                order.MachineId = string.Empty;
            }

            _context.JobOrders.Add(order);
            
            // Update machine's assigned job if machine is assigned
            if (!string.IsNullOrEmpty(order.MachineId))
            {
                var machine = await _context.Machines.FindAsync(order.MachineId);
                if (machine != null)
                {
                    machine.AssignedJob = order.Id;
                }
            }
            
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetOrder), new { id = order.Id }, order);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error creating order: {ex.Message}");
            Console.WriteLine($"Stack trace: {ex.StackTrace}");
            Console.WriteLine($"Inner exception: {ex.InnerException?.Message}");
            return StatusCode(500, new { message = ex.Message, details = ex.InnerException?.Message });
        }
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateOrder(string id, [FromBody] JobOrder order)
    {
        var existing = await _context.JobOrders.FindAsync(id);
        if (existing == null)
            return NotFound();

        // Validate new machine exists if assigned
        if (!string.IsNullOrEmpty(order.MachineId))
        {
            var machineExists = await _context.Machines.AnyAsync(m => m.Id == order.MachineId);
            if (!machineExists)
            {
                return BadRequest(new { message = $"Machine '{order.MachineId}' does not exist" });
            }
        }

        // If machine changed, update both old and new machines
        if (existing.MachineId != order.MachineId)
        {
            // Clear old machine assignment
            if (!string.IsNullOrEmpty(existing.MachineId))
            {
                var oldMachine = await _context.Machines.FindAsync(existing.MachineId);
                if (oldMachine != null && oldMachine.AssignedJob == id)
                {
                    oldMachine.AssignedJob = string.Empty;
                }
            }

            // Set new machine assignment
            if (!string.IsNullOrEmpty(order.MachineId))
            {
                var newMachine = await _context.Machines.FindAsync(order.MachineId);
                if (newMachine != null)
                {
                    newMachine.AssignedJob = id;
                }
            }
        }

        existing.ClientName = order.ClientName;
        existing.DesignId = order.DesignId;
        existing.MachineId = order.MachineId ?? string.Empty;
        existing.TargetQty = order.TargetQty;
        existing.CompletedQty = order.CompletedQty;
        existing.RatePer1k = order.RatePer1k;
        existing.Status = order.Status;
        existing.Priority = order.Priority;
        existing.Deadline = order.Deadline;
        existing.Notes = order.Notes;
        existing.UpdatedAt = DateTime.Now;

        await _context.SaveChangesAsync();
        return Ok(existing);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteOrder(string id)
    {
        try
        {
            var order = await _context.JobOrders.FindAsync(id);
            if (order == null)
                return NotFound(new { message = "Order not found" });

            // Clear machine assignment if this order is assigned to a machine
            if (!string.IsNullOrEmpty(order.MachineId))
            {
                var machine = await _context.Machines.FindAsync(order.MachineId);
                if (machine != null && machine.AssignedJob == id)
                {
                    machine.AssignedJob = string.Empty;
                }
            }

            // First, delete all related invoices
            var relatedInvoices = await _context.Invoices
                .Where(i => i.OrderId == id)
                .ToListAsync();
            
            if (relatedInvoices.Any())
            {
                _context.Invoices.RemoveRange(relatedInvoices);
            }

            // Then delete the order
            _context.JobOrders.Remove(order);
            await _context.SaveChangesAsync();
            
            return Ok(new { message = "Order and related invoices deleted successfully" });
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error deleting order: {ex.Message}");
            return StatusCode(500, new { message = ex.Message });
        }
    }

    [HttpPost("{id}/invoice")]
    public async Task<IActionResult> GenerateInvoice(string id)
    {
        try
        {
            Console.WriteLine($"Generating invoice for order: {id}");
            
            var order = await _context.JobOrders.FindAsync(id);
            if (order == null)
            {
                Console.WriteLine("Order not found");
                return NotFound(new { message = "Order not found" });
            }

            Console.WriteLine($"Order found: {order.ClientName}");

            // Get design separately
            var design = await _context.Designs.FindAsync(order.DesignId);
            if (design == null)
            {
                Console.WriteLine("Design not found");
                return BadRequest(new { message = "Design not found for this order" });
            }

            Console.WriteLine($"Design found: {design.Name}");

            // Calculate amount: (total_stitches / 1000) * completed_qty * rate_per_1k
            var amount = (design.TotalStitches / 1000.0m) * order.CompletedQty * order.RatePer1k;
            Console.WriteLine($"Calculated amount: {amount}");

            // Generate invoice ID
            var count = await _context.Invoices.CountAsync();
            var invoiceId = $"INV-{(count + 1):D4}";
            Console.WriteLine($"Invoice ID: {invoiceId}");

            var invoice = new Invoice
            {
                Id = invoiceId,
                OrderId = order.Id,
                ClientName = order.ClientName,
                Amount = amount,
                Status = "Unpaid",
                IssuedAt = DateTime.Today,
                DueDate = DateTime.Today.AddDays(30)
            };

            _context.Invoices.Add(invoice);
            await _context.SaveChangesAsync();
            
            Console.WriteLine("Invoice saved successfully");

            return Ok(new { 
                message = "Invoice generated successfully", 
                invoice = new {
                    invoice.Id,
                    invoice.OrderId,
                    invoice.ClientName,
                    invoice.Amount,
                    invoice.Status,
                    invoice.IssuedAt,
                    invoice.DueDate
                }
            });
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error generating invoice: {ex.Message}");
            Console.WriteLine($"Stack trace: {ex.StackTrace}");
            Console.WriteLine($"Inner exception: {ex.InnerException?.Message}");
            return StatusCode(500, new { message = ex.Message, details = ex.InnerException?.Message });
        }
    }
}
