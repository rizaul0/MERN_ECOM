const PDFDocument = require("pdfkit");

const generateInvoice = (order) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        margin: 45,
        size: "A4",
      });

      const chunks = [];

      // IMPORTANT:
      // Collect PDF data
      doc.on("data", (chunk) => {
        chunks.push(chunk);
      });

      doc.on("end", () => {
        const pdfBuffer = Buffer.concat(chunks);

        console.log(
          "Generated invoice size:",
          pdfBuffer.length,
          "bytes"
        );

        if (pdfBuffer.length === 0) {
          reject(
            new Error("Generated invoice PDF is empty")
          );
          return;
        }

        resolve(pdfBuffer);
      });

      doc.on("error", (error) => {
        reject(error);
      });

      // =================================================
      // COLORS
      // =================================================

      const primary = "#1769aa";
      const dark = "#222222";
      const gray = "#666666";
      const lightGray = "#eeeeee";

      // =================================================
      // HEADER
      // =================================================

      doc
        .fontSize(26)
        .font("Helvetica-Bold")
        .fillColor(primary)
        .text("MERN ECOM", 50, 50);

      doc
        .fontSize(10)
        .font("Helvetica")
        .fillColor(gray)
        .text(
          "Your trusted online shopping destination",
          50,
          82
        );

      // Company information
      doc
        .fontSize(10)
        .font("Helvetica-Bold")
        .fillColor(dark)
        .text(
          "MERN ECOM",
          380,
          50,
          {
            width: 165,
            align: "right",
          }
        );

      doc
        .fontSize(9)
        .font("Helvetica")
        .fillColor(gray)
        .text(
          "MERN E-Commerce",
          380,
          67,
          {
            width: 165,
            align: "right",
          }
        );

      doc
        .text(
          "India",
          380,
          82,
          {
            width: 165,
            align: "right",
          }
        );

      // Divider
      doc
        .moveTo(50, 105)
        .lineTo(545, 105)
        .strokeColor(lightGray)
        .stroke();

      // =================================================
      // INVOICE TITLE
      // =================================================

      doc
        .fontSize(25)
        .font("Helvetica-Bold")
        .fillColor(dark)
        .text("INVOICE", 50, 130);

      // =================================================
      // ORDER INFORMATION
      // =================================================

      const invoiceDate = new Date(
        order.createdAt
      ).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });

      doc
        .fontSize(10)
        .font("Helvetica")
        .fillColor(dark)
        .text(
          `Invoice Number: ${String(order._id).slice(-10)}`,
          340,
          135
        );

      doc.text(
        `Invoice Date: ${invoiceDate}`,
        340,
        151
      );

      doc.text(
        `Order Number: ${order._id}`,
        340,
        167
      );

      doc.text(
        `Payment Method: ${order.paymentMethod}`,
        340,
        183
      );

      // =================================================
      // CUSTOMER INFORMATION
      // =================================================

      doc
        .fontSize(13)
        .font("Helvetica-Bold")
        .fillColor(dark)
        .text(
          "Bill To",
          50,
          205
        );

      doc
        .fontSize(10)
        .font("Helvetica")
        .fillColor(gray);

      const address =
        order.shippingAddress || {};

      doc.text(
        address.fullName ||
          order.user?.name ||
          "",
        50,
        225
      );

      doc.text(
        address.address || "",
        50,
        241,
        {
          width: 240,
        }
      );

      doc.text(
        `${address.city || ""}, ${
          address.state || ""
        }`,
        50,
        270
      );

      doc.text(
        `${address.postalCode || ""}, ${
          address.country || "India"
        }`,
        50,
        286
      );

      if (order.user?.email) {
        doc.text(
          `Email: ${order.user.email}`,
          50,
          302
        );
      }

      // =================================================
      // PAYMENT STATUS
      // =================================================

      const status =
        order.paymentStatus === "Paid"
          ? "PAID"
          : order.paymentMethod === "COD"
          ? "CASH ON DELIVERY"
          : String(
              order.paymentStatus || ""
            ).toUpperCase();

      doc
        .roundedRect(
          390,
          215,
          155,
          42,
          6
        )
        .fillColor(
          order.paymentStatus === "Paid"
            ? "#e8f7ee"
            : "#fff4df"
        );

      doc
        .fontSize(10)
        .font("Helvetica-Bold")
        .fillColor(
          order.paymentStatus === "Paid"
            ? "#198754"
            : "#b26a00"
        )
        .text(
          status,
          390,
          230,
          {
            width: 155,
            align: "center",
          }
        );

      // =================================================
      // ITEMS TABLE
      // =================================================

      const tableTop = 350;

      doc
        .rect(
          50,
          tableTop,
          495,
          30
        )
        .fillColor(dark)
        .fill();

      doc
        .fontSize(10)
        .font("Helvetica-Bold")
        .fillColor("#ffffff")
        .text(
          "Product",
          60,
          tableTop + 9
        );

      doc.text(
        "Quantity",
        375,
        tableTop + 9,
        {
          width: 65,
          align: "center",
        }
      );

      doc.text(
        "Price",
        455,
        tableTop + 9,
        {
          width: 80,
          align: "right",
        }
      );

      let currentY = tableTop + 30;

      order.orderItems.forEach(
        (item, index) => {
          const rowHeight = 38;

          if (index % 2 === 0) {
            doc
              .rect(
                50,
                currentY,
                495,
                rowHeight
              )
              .fillColor("#f8f8f8")
              .fill();
          }

          doc
            .fontSize(9)
            .font("Helvetica")
            .fillColor(dark)
            .text(
              item.product?.name ||
                "Product",
              60,
              currentY + 12,
              {
                width: 290,
              }
            );

          doc.text(
            String(item.qty),
            375,
            currentY + 12,
            {
              width: 65,
              align: "center",
            }
          );

          doc.text(
            `₹${Number(
              item.price
            ).toLocaleString("en-IN", {
              minimumFractionDigits: 2,
            })}`,
            455,
            currentY + 12,
            {
              width: 80,
              align: "right",
            }
          );

          doc
            .moveTo(
              50,
              currentY + rowHeight
            )
            .lineTo(
              545,
              currentY + rowHeight
            )
            .strokeColor("#dddddd")
            .stroke();

          currentY += rowHeight;
        }
      );

      // =================================================
      // TOTALS
      // =================================================

      currentY += 25;

      const subtotal = order.orderItems.reduce(
        (sum, item) =>
          sum +
          Number(item.price) *
            Number(item.qty),
        0
      );

      doc
        .fontSize(10)
        .font("Helvetica")
        .fillColor(gray)
        .text(
          "Subtotal",
          350,
          currentY
        );

      doc
        .fillColor(dark)
        .text(
          `₹${subtotal.toLocaleString(
            "en-IN",
            {
              minimumFractionDigits: 2,
            }
          )}`,
          450,
          currentY,
          {
            width: 95,
            align: "right",
          }
        );

      currentY += 25;

      doc
        .text(
          "Shipping",
          350,
          currentY
        );

      doc.text(
        "Free",
        450,
        currentY,
        {
          width: 95,
          align: "right",
        }
      );

      currentY += 20;

      doc
        .moveTo(340, currentY)
        .lineTo(545, currentY)
        .strokeColor(dark)
        .stroke();

      currentY += 15;

      doc
        .fontSize(14)
        .font("Helvetica-Bold")
        .fillColor(dark)
        .text(
          "Total",
          350,
          currentY
        );

      doc.text(
        `₹${Number(
          order.totalPrice
        ).toLocaleString(
          "en-IN",
          {
            minimumFractionDigits: 2,
          }
        )}`,
        430,
        currentY,
        {
          width: 115,
          align: "right",
        }
      );

      // =================================================
      // FOOTER
      // =================================================

      doc
        .fontSize(11)
        .font("Helvetica-Bold")
        .fillColor(primary)
        .text(
          "Thank you for shopping with MERN ECOM!",
          50,
          700,
          {
            width: 495,
            align: "center",
          }
        );

      doc
        .fontSize(9)
        .font("Helvetica")
        .fillColor(gray)
        .text(
          "This is a computer-generated invoice and does not require a signature.",
          50,
          720,
          {
            width: 495,
            align: "center",
          }
        );

      doc.end();

    } catch (error) {
      reject(error);
    }
  });
};

module.exports = generateInvoice;