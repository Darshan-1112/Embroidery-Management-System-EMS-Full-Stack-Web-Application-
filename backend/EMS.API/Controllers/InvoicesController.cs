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
public class InvoicesController : ControllerBase
{
    private readonly EmsDbContext _context;
    private readonly IPdfService _pdfService;

    public InvoicesController(EmsDbContext context, IPdfService pdfService)
    {
        _context = context;
        _pdfService = pdfService;
    }

    [HttpGet]
    public async Task<IActionResult> GetInvoices(
        [FromQuery] int page = 1,
        [FromQuery] string? status = null)
    {
        try
        {
            Console.WriteLine($"📄 GetInvoices called - Page: {page}, Status: '{status}'");
            
            // Check if table exists by trying to query it
            var query = _context.Invoices.AsQueryable();

            if (!string.IsNullOrEmpty(status) && status.Trim() != "")
                query = query.Where(i => i.Status == status);

            var total = await query.CountAsync();
            Console.WriteLine($"📊 Total invoices in database: {total}");
            
            if (total == 0)
            {
                Console.WriteLine("✅ No invoices found, returning empty array");
                return Ok(new
                {
                    data = new List<object>(),
                    total = 0,
                    page = 1,
                    perPage = 10,
                    totalPages = 0
                });
            }
            
            var perPage = 10;
            var invoicesList = await query
                .OrderByDescending(i => i.CreatedAt)
                .Skip((page - 1) * perPage)
                .Take(perPage)
                .ToListAsync();

            Console.WriteLine($"✅ Retrieved {invoicesList.Count} invoices from database");

            var result = new List<object>();
            foreach (var inv in invoicesList)
            {
                result.Add(new
                {
                    id = inv.Id ?? "",
                    orderId = inv.OrderId ?? "",
                    clientName = inv.ClientName ?? "",
                    amount = inv.Amount,
                    status = inv.Status ?? "Unpaid",
                    issuedAt = inv.IssuedAt.ToString("yyyy-MM-dd"),
                    dueDate = inv.DueDate.ToString("yyyy-MM-dd"),
                    createdAt = inv.CreatedAt.ToString("yyyy-MM-dd HH:mm:ss")
                });
            }

            Console.WriteLine($"✅ Returning {result.Count} invoices to frontend");

            return Ok(new
            {
                data = result,
                total = total,
                page = page,
                perPage = perPage,
                totalPages = (int)Math.Ceiling(total / (double)perPage)
            });
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ ERROR in GetInvoices:");
            Console.WriteLine($"   Message: {ex.Message}");
            Console.WriteLine($"   Stack: {ex.StackTrace}");
            if (ex.InnerException != null)
            {
                Console.WriteLine($"   Inner: {ex.InnerException.Message}");
            }
            
            // Return empty array instead of error
            return Ok(new
            {
                data = new List<object>(),
                total = 0,
                page = 1,
                perPage = 10,
                totalPages = 0,
                error = ex.Message
            });
        }
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetInvoice(string id)
    {
        try
        {
            var invoice = await _context.Invoices.FindAsync(id);

            if (invoice == null)
                return NotFound();

            return Ok(new
            {
                id = invoice.Id,
                orderId = invoice.OrderId,
                clientName = invoice.ClientName,
                amount = invoice.Amount,
                status = invoice.Status,
                issuedAt = invoice.IssuedAt.ToString("yyyy-MM-dd"),
                dueDate = invoice.DueDate.ToString("yyyy-MM-dd"),
                createdAt = invoice.CreatedAt.ToString("yyyy-MM-dd HH:mm:ss")
            });
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Error in GetInvoice: {ex.Message}");
            return StatusCode(500, new { message = ex.Message });
        }
    }

    [HttpPut("{id}/paid")]
    public async Task<IActionResult> MarkAsPaid(string id)
    {
        var invoice = await _context.Invoices.FindAsync(id);
        if (invoice == null)
            return NotFound();

        invoice.Status = "Paid";
        await _context.SaveChangesAsync();

        return Ok(invoice);
    }

    [AllowAnonymous]
    [HttpGet("{id}/pdf")]
    public async Task<IActionResult> DownloadPdf(string id)
    {
        try
        {
            var invoice = await _context.Invoices.FindAsync(id);
            if (invoice == null)
                return NotFound(new { message = "Invoice not found" });

            var order = await _context.JobOrders.FindAsync(invoice.OrderId);
            var design = order != null ? await _context.Designs.FindAsync(order.DesignId) : null;

            // Set navigation properties for PDF generation
            invoice.Order = order;
            if (order != null)
            {
                order.Design = design;
            }

            var pdfBytes = _pdfService.GenerateInvoicePdf(invoice);
            return File(pdfBytes, "application/pdf", $"{invoice.Id}.pdf");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error generating PDF: {ex.Message}");
            return StatusCode(500, new { message = ex.Message });
        }
    }
}
