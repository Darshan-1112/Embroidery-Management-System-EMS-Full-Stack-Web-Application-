import PDFDocument from 'pdfkit';

/**
 * PdfService — mirrors PdfService.cs (QuestPDF → PDFKit)
 * Generates invoice PDF as a Buffer.
 */
const pdfService = {
  /**
   * Generates an invoice PDF and returns it as a Buffer.
   * Mirrors: GenerateInvoicePdf(Invoice invoice)
   */
  generateInvoicePdf(invoice) {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A4', margin: 56 });
      const chunks = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const formatDate = (d) => {
        if (!d) return '';
        const date = d instanceof Date ? d : new Date(d);
        return date.toLocaleDateString('en-GB'); // dd/MM/yyyy
      };

      // ── Header ──────────────────────────────────────────────
      doc.fontSize(28).fillColor('#1d4ed8').text('INVOICE', { align: 'left' });
      doc.moveDown(1);

      // ── Invoice meta (two columns) ───────────────────────────
      const startY = doc.y;
      doc.fontSize(11).fillColor('#111827');

      // Left column
      doc.font('Helvetica-Bold').text(`Invoice #: ${invoice.id}`, 56, startY);
      doc.font('Helvetica').text(`Order #:   ${invoice.order_id}`);
      doc.text(`Client:    ${invoice.client_name}`);

      // Right column
      const statusColor = invoice.status === 'Paid' ? '#16a34a' : '#ea580c';
      doc.font('Helvetica').fillColor('#111827')
        .text(`Issued: ${formatDate(invoice.issued_at)}`, 350, startY, { align: 'right', width: 189 });
      doc.text(`Due:    ${formatDate(invoice.due_date)}`, 350, doc.y - doc.currentLineHeight(), { align: 'right', width: 189 });
      doc.fillColor(statusColor)
        .text(`Status: ${invoice.status}`, 350, doc.y - doc.currentLineHeight(), { align: 'right', width: 189 });

      doc.fillColor('#111827').moveDown(1.5);

      // ── Divider ──────────────────────────────────────────────
      doc.moveTo(56, doc.y).lineTo(539, doc.y).strokeColor('#d1d5db').lineWidth(1).stroke();
      doc.moveDown(1);

      // ── Amount ───────────────────────────────────────────────
      const amount = parseFloat(invoice.amount).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      doc.fontSize(24).fillColor('#1e3a8a').font('Helvetica-Bold')
        .text(`Amount: \u20B9${amount}`);

      doc.moveDown(2);

      // ── Thank you note ───────────────────────────────────────
      doc.fontSize(10).fillColor('#9ca3af').font('Helvetica-Oblique')
        .text('Thank you for your business!');

      // ── Footer ───────────────────────────────────────────────
      doc.fontSize(9).fillColor('#6b7280').font('Helvetica')
        .text(
          'EMS - Embroidery Management System',
          56,
          doc.page.height - 60,
          { align: 'center', width: 483 }
        );

      doc.end();
    });
  },
};

export default pdfService;
