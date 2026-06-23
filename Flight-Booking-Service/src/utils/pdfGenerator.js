const PDFDocument = require('pdfkit');

async function generateTicketPDFBuffer(ticketData) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A5', margin: 20 }); // Compact like a real ticket
    const buffers = [];

    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => resolve(Buffer.concat(buffers)));
    doc.on('error', reject);

    // 🎟️ Ticket Border
    doc
      .rect(10, 10, doc.page.width - 20, doc.page.height - 20)
      .lineWidth(2)
      .stroke('#1E90FF');

    // 🏷️ Airline Header
    doc
      .fontSize(22)
      .fillColor('#1E90FF')
      .font('Helvetica-Bold')
      .text('Tripma Airlines', { align: 'center' });

    doc.moveDown(0.5);
    doc
      .fontSize(12)
      .fillColor('#333')
      .text('Flight Ticket Confirmation', { align: 'center' });

    doc.moveDown(1);

    // 🔹 Horizontal Divider
    doc
      .moveTo(30, doc.y)
      .lineTo(doc.page.width - 30, doc.y)
      .strokeColor('#aaa')
      .stroke();

    doc.moveDown(1);

    // 🧾 Booking Info Section
    doc
      .font('Helvetica-Bold')
      .fontSize(12)
      .fillColor('#000')
      .text('Booking Details:', { underline: true });

    doc.moveDown(0.5);
    doc
      .font('Helvetica')
      .fontSize(11)
      .fillColor('#333')
      .text(`Booking ID: ${ticketData.bookingId}`)
      .text(`Passenger Name: ${ticketData.name}`)
      .text(`Age: ${ticketData.age}`)
      .text(`Gender: ${ticketData.gender}`);

    doc.moveDown(1);

    // ✈️ Flight Details Section
    doc
      .font('Helvetica-Bold')
      .fontSize(12)
      .fillColor('#000')
      .text('Flight Details:', { underline: true });

    doc.moveDown(0.5);
    doc
      .font('Helvetica')
      .fontSize(11)
      .fillColor('#333')
      .text(`Flight Number: ${ticketData.flightNumber}`)
      .text(`From: ${ticketData.from}`)
      .text(`To: ${ticketData.to}`)
      .text(`Departure Time: ${ticketData.departureTime}`)
      .text(`Arrival Time: ${ticketData.arrivalTime}`)
      .text(`Total Fare: ₹${ticketData.totalCost}`, { align: 'right' });

    // ✂️ Dotted Cut Line
    doc
      .moveDown(1.5)
      .strokeColor('#bbb')
      .dash(5, { space: 5 })
      .moveTo(20, doc.y)
      .lineTo(doc.page.width - 20, doc.y)
      .stroke()
      .undash();

    doc.moveDown(1);

    // ✅ Footer / Thank You
    doc
      .font('Helvetica-Oblique')
      .fontSize(10)
      .fillColor('#555')
      .text('Thank you for choosing Tripma Airlines!', { align: 'center' });

    doc
      .font('Helvetica-Oblique')
      .fontSize(8)
      .fillColor('#999')
      .text('This is an e-ticket. No signature required.', { align: 'center' });

    // 🎫 Optional Barcode Look
    doc
      .moveDown(1)
      .rect(doc.page.width / 2 - 40, doc.y, 80, 30)
      .fillAndStroke('#000', '#000');

    doc.end();
  });
}

module.exports = { generateTicketPDFBuffer };
