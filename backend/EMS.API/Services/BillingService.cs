namespace EMS.API.Services;

public class BillingService : IBillingService
{
    public decimal CalculateAmount(long totalStitches, int completedQty, decimal ratePer1000)
    {
        // Formula: (Stitches / 1000) * Rate * Completed Pieces
        return (totalStitches / 1000m) * ratePer1000 * completedQty;
    }

    public string GenerateInvoiceId(int currentCount)
    {
        return $"INV-{(currentCount + 1):D4}";
    }

    public string GenerateOrderId(int currentCount)
    {
        return $"JOB-{(currentCount + 1):D4}";
    }
}
