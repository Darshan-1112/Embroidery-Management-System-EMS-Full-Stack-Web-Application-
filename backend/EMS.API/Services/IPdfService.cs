using EMS.API.Models;

namespace EMS.API.Services;

public interface IPdfService
{
    byte[] GenerateInvoicePdf(Invoice invoice);
}
