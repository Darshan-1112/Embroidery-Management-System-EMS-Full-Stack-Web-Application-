using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using EMS.API.Models;

namespace EMS.API.Services;

public class PdfService : IPdfService
{
    public byte[] GenerateInvoicePdf(Invoice invoice)
    {
        QuestPDF.Settings.License = LicenseType.Community;

        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(2, Unit.Centimetre);
                page.PageColor(Colors.White);
                page.DefaultTextStyle(x => x.FontSize(11));

                page.Header()
                    .Text("INVOICE")
                    .SemiBold().FontSize(28).FontColor(Colors.Blue.Medium);

                page.Content()
                    .PaddingVertical(1, Unit.Centimetre)
                    .Column(x =>
                    {
                        x.Spacing(20);

                        x.Item().Row(row =>
                        {
                            row.RelativeItem().Column(col =>
                            {
                                col.Item().Text($"Invoice #: {invoice.Id}").SemiBold();
                                col.Item().Text($"Order #: {invoice.OrderId}");
                                col.Item().Text($"Client: {invoice.ClientName}");
                            });

                            row.RelativeItem().Column(col =>
                            {
                                col.Item().AlignRight().Text($"Issued: {invoice.IssuedAt:dd/MM/yyyy}");
                                col.Item().AlignRight().Text($"Due: {invoice.DueDate:dd/MM/yyyy}");
                                col.Item().AlignRight().Text($"Status: {invoice.Status}").FontColor(
                                    invoice.Status == "Paid" ? Colors.Green.Medium : Colors.Orange.Medium);
                            });
                        });

                        x.Item().LineHorizontal(1).LineColor(Colors.Grey.Lighten2);

                        x.Item().Text($"Amount: ₹{invoice.Amount:N2}")
                            .FontSize(24).SemiBold().FontColor(Colors.Blue.Darken2);

                        x.Item().PaddingTop(20).Text("Thank you for your business!")
                            .FontSize(10).Italic().FontColor(Colors.Grey.Medium);
                    });

                page.Footer()
                    .AlignCenter()
                    .Text(x =>
                    {
                        x.Span("EMS - Embroidery Management System | ");
                        x.Span("Page ");
                        x.CurrentPageNumber();
                    });
            });
        });

        return document.GeneratePdf();
    }
}
