namespace EMS.API.Services;

public interface IBillingService
{
    decimal CalculateAmount(long totalStitches, int completedQty, decimal ratePer1000);
    string GenerateInvoiceId(int currentCount);
    string GenerateOrderId(int currentCount);
}
