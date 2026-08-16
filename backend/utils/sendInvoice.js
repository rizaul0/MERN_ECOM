const generateInvoice = require("./generateInvoice");
const sendEmail = require("./sendmail");

const sendInvoiceEmail = async (order) => {
  try {
    // =================================================
    // 1. GENERATE PDF
    // =================================================

    const pdfBuffer = await generateInvoice(order);

    if (
      !pdfBuffer ||
      !Buffer.isBuffer(pdfBuffer) ||
      pdfBuffer.length === 0
    ) {
      throw new Error("Invoice PDF is empty");
    }

    console.log(
      "Invoice PDF generated:",
      pdfBuffer.length,
      "bytes"
    );

    // =================================================
    // 2. CUSTOMER INFORMATION
    // =================================================

    const customerName =
      order.user?.name ||
      order.shippingAddress?.fullName ||
      "Customer";

    const customerEmail =
      order.user?.email;

    if (!customerEmail) {
      throw new Error(
        "Customer email not found"
      );
    }

    const orderDate = new Date(
      order.createdAt
    ).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

    // =================================================
    // 3. SHIPPING ADDRESS
    // =================================================

    const address =
      order.shippingAddress || {};

    // =================================================
    // 4. CALCULATE SUBTOTAL
    // =================================================

    const subtotal = order.orderItems.reduce(
      (total, item) => {
        const price =
          Number(item.price) || 0;

        const quantity =
          Number(item.qty) || 0;

        return total + price * quantity;
      },
      0
    );

    const discount =
      Math.max(
        0,
        subtotal -
          Number(order.totalPrice || 0)
      );

    // =================================================
    // 5. PRODUCT HTML
    // =================================================

    const itemsHtml =
      order.orderItems
        .map((item) => {
          const productName =
            item.product?.name ||
            "Product";

          const quantity =
            Number(item.qty) || 0;

          const price =
            Number(item.price) || 0;

          const itemTotal =
            quantity * price;

          return `
            <tr>

              <td style="
                padding:12px;
                border:1px solid #ddd;
                font-size:13px;
                color:#333;
              ">
                ${productName}
              </td>

              <td style="
                padding:12px;
                border:1px solid #ddd;
                text-align:center;
                font-size:13px;
                color:#333;
              ">
                ${quantity}
              </td>

              <td style="
                padding:12px;
                border:1px solid #ddd;
                text-align:right;
                font-size:13px;
                color:#333;
              ">
                ₹${itemTotal.toLocaleString(
                  "en-IN"
                )}
              </td>

            </tr>
          `;
        })
        .join("");

    // =================================================
    // 6. DISCOUNT HTML
    // =================================================

    const discountHtml =
      discount > 0
        ? `
          <tr>

            <td style="
              padding:8px;
              color:#198754;
              text-align:right;
            ">
              Discount:
            </td>

            <td style="
              padding:8px;
              color:#198754;
              text-align:right;
            ">
              -₹${discount.toLocaleString(
                "en-IN"
              )}
            </td>

          </tr>
        `
        : "";

    // =================================================
    // 7. PAYMENT STATUS
    // =================================================

    const paymentStatus =
      order.paymentStatus || "Pending";

    const paymentStatusColor =
      paymentStatus === "Paid"
        ? "#198754"
        : paymentStatus === "Pending"
        ? "#f59e0b"
        : "#dc3545";

    // =================================================
    // 8. HTML EMAIL
    // =================================================

    const html = `
<!DOCTYPE html>

<html>

<head>

<meta charset="UTF-8">

<meta name="viewport"
      content="width=device-width, initial-scale=1.0">

<title>MERN ECOM Order Confirmation</title>

</head>

<body style="
  margin:0;
  padding:0;
  background:#f4f4f4;
  font-family:Arial,Helvetica,sans-serif;
">

<table
  width="100%"
  cellpadding="0"
  cellspacing="0"
  style="
    background:#f4f4f4;
    padding:30px 0;
  "
>

<tr>

<td align="center">

<table
  width="620"
  cellpadding="0"
  cellspacing="0"
  style="
    width:100%;
    max-width:620px;
    background:#ffffff;
    border:1px solid #e0e0e0;
  "
>

<!-- ================================================= -->
<!-- HEADER -->
<!-- ================================================= -->

<tr>

<td style="
  background:#1769aa;
  padding:28px 30px;
  color:#ffffff;
">

<div style="
  font-size:27px;
  font-weight:bold;
">

🛍️ MERN ECOM

</div>

<div style="
  font-size:13px;
  margin-top:7px;
">

Thank you for shopping with us

</div>

</td>

</tr>


<!-- ================================================= -->
<!-- GREETING -->
<!-- ================================================= -->

<tr>

<td style="
  padding:32px 35px 20px;
">

<h1 style="
  margin:0;
  font-size:24px;
  color:#222222;
">

Thanks for being a part of the
<span style="color:#1769aa;">
MERN ECOM family
</span>!

</h1>

<p style="
  margin-top:18px;
  color:#555555;
  font-size:14px;
  line-height:1.6;
">

Hello ${customerName},

</p>

<p style="
  color:#555555;
  font-size:14px;
  line-height:1.6;
">

We have successfully processed your
order. Your invoice is attached to this
email as a PDF.

</p>

</td>

</tr>


<!-- ================================================= -->
<!-- ORDER INFORMATION -->
<!-- ================================================= -->

<tr>

<td style="
  padding:10px 35px 25px;
">

<div style="
  color:#1769aa;
  font-size:15px;
  font-weight:bold;
  margin-bottom:10px;
">

Order Information

</div>

<table
  width="100%"
  cellpadding="0"
  cellspacing="0"
  style="
    border:1px solid #dddddd;
  "
>

<tr>

<td style="
  padding:11px;
  color:#666666;
  border-bottom:1px solid #eeeeee;
">

Order ID

</td>

<td style="
  padding:11px;
  text-align:right;
  font-weight:bold;
  border-bottom:1px solid #eeeeee;
">

${order._id}

</td>

</tr>


<tr>

<td style="
  padding:11px;
  color:#666666;
  border-bottom:1px solid #eeeeee;
">

Order Date

</td>

<td style="
  padding:11px;
  text-align:right;
  border-bottom:1px solid #eeeeee;
">

${orderDate}

</td>

</tr>


<tr>

<td style="
  padding:11px;
  color:#666666;
  border-bottom:1px solid #eeeeee;
">

Payment Method

</td>

<td style="
  padding:11px;
  text-align:right;
  border-bottom:1px solid #eeeeee;
">

${order.paymentMethod}

</td>

</tr>


<tr>

<td style="
  padding:11px;
  color:#666666;
">

Payment Status

</td>

<td style="
  padding:11px;
  text-align:right;
  color:${paymentStatusColor};
  font-weight:bold;
">

${paymentStatus}

</td>

</tr>

</table>

</td>

</tr>


<!-- ================================================= -->
<!-- PRODUCTS -->
<!-- ================================================= -->

<tr>

<td style="
  padding:5px 35px 25px;
">

<div style="
  color:#1769aa;
  font-size:15px;
  font-weight:bold;
  margin-bottom:10px;
">

Order Summary

</div>

<table
  width="100%"
  cellpadding="0"
  cellspacing="0"
  style="
    border-collapse:collapse;
  "
>

<thead>

<tr style="
  background:#222222;
  color:#ffffff;
">

<th style="
  padding:12px;
  text-align:left;
  font-size:13px;
">

Product

</th>

<th style="
  padding:12px;
  text-align:center;
  font-size:13px;
">

Quantity

</th>

<th style="
  padding:12px;
  text-align:right;
  font-size:13px;
">

Price

</th>

</tr>

</thead>

<tbody>

${itemsHtml}

</tbody>

</table>

</td>

</tr>


<!-- ================================================= -->
<!-- TOTAL -->
<!-- ================================================= -->

<tr>

<td style="
  padding:5px 35px 30px;
">

<table
  width="100%"
  cellpadding="0"
  cellspacing="0"
>

<tr>

<td style="
  padding:8px;
  text-align:right;
  color:#666666;
">

Subtotal:

</td>

<td style="
  padding:8px;
  width:130px;
  text-align:right;
">

₹${subtotal.toLocaleString(
  "en-IN"
)}

</td>

</tr>


${discountHtml}


<tr>

<td style="
  padding:13px 8px;
  border-top:2px solid #222222;
  font-size:18px;
  font-weight:bold;
  text-align:right;
">

Total:

</td>

<td style="
  padding:13px 8px;
  border-top:2px solid #222222;
  font-size:18px;
  font-weight:bold;
  text-align:right;
">

₹${Number(
  order.totalPrice
).toLocaleString("en-IN")}

</td>

</tr>

</table>

</td>

</tr>


<!-- ================================================= -->
<!-- DELIVERY ADDRESS -->
<!-- ================================================= -->

<tr>

<td style="
  padding:0 35px 30px;
">

<div style="
  color:#1769aa;
  font-size:15px;
  font-weight:bold;
  margin-bottom:10px;
">

Delivery Address

</div>

<div style="
  border:1px solid #dddddd;
  padding:15px;
  color:#555555;
  font-size:13px;
  line-height:1.6;
">

<strong>
${address.fullName || customerName}
</strong>

<br>

${address.address || ""}

<br>

${address.city || ""}

${address.state
  ? `, ${address.state}`
  : ""}

<br>

${address.postalCode || ""}

<br>

${address.country || "India"}

<br>

${order.user?.email || ""}

</div>

</td>

</tr>


<!-- ================================================= -->
<!-- ATTACHMENT NOTICE -->
<!-- ================================================= -->

<tr>

<td style="
  padding:0 35px 30px;
">

<div style="
  background:#f0f7ff;
  border:1px solid #cfe2ff;
  padding:15px;
  font-size:13px;
  color:#333333;
">

<strong>
📎 Invoice attached
</strong>

<br>

Your official MERN ECOM invoice is
attached to this email as a PDF.

</div>

</td>

</tr>


<!-- ================================================= -->
<!-- FOOTER -->
<!-- ================================================= -->

<tr>

<td style="
  background:#f7f7f7;
  padding:25px 35px;
  text-align:center;
">

<div style="
  font-size:14px;
  color:#222222;
  font-weight:bold;
">

Thank you for shopping with MERN ECOM!

</div>

<div style="
  font-size:12px;
  color:#777777;
  margin-top:8px;
">

If you have any questions about your
order, please contact our support team.

</div>

<div style="
  font-size:11px;
  color:#aaaaaa;
  margin-top:15px;
">

© ${new Date().getFullYear()} MERN ECOM

</div>

</td>

</tr>

</table>

</td>

</tr>

</table>

</body>

</html>
`;

    // =================================================
    // 9. PLAIN TEXT VERSION
    // =================================================

    const text = `
Hello ${customerName},

Thank you for shopping with MERN ECOM.

Your order has been successfully placed.

--------------------------------
ORDER INFORMATION
--------------------------------

Order ID: ${order._id}
Order Date: ${orderDate}
Payment Method: ${order.paymentMethod}
Payment Status: ${paymentStatus}

--------------------------------
ORDER TOTAL
--------------------------------

Subtotal: ₹${subtotal}

${
  discount > 0
    ? `Discount: -₹${discount}`
    : ""
}

Total: ₹${order.totalPrice}

--------------------------------
DELIVERY ADDRESS
--------------------------------

${address.fullName || customerName}
${address.address || ""}
${address.city || ""}, ${address.state || ""}
${address.postalCode || ""}
${address.country || "India"}

Your invoice is attached to this email.

Thank you,
MERN ECOM
`;

    // =================================================
    // 10. PDF ATTACHMENT
    // =================================================

    const attachments = [
      {
        filename:
          `invoice-${order._id}.pdf`,

        content: pdfBuffer,

        contentType:
          "application/pdf",

        disposition:
          "attachment",
      },
    ];

    console.log(
      "Preparing invoice email..."
    );

    console.log(
      "Customer:",
      customerEmail
    );

    console.log(
      "Attachment:",
      attachments[0].filename
    );

    console.log(
      "Attachment size:",
      pdfBuffer.length,
      "bytes"
    );

    // =================================================
    // 11. SEND EMAIL
    // =================================================

    const info = await sendEmail(
      customerEmail,

      `MERN ECOM - Order Confirmation #${order._id}`,

      text,

      html,

      attachments
    );

    console.log(
      "================================="
    );

    console.log(
      "INVOICE EMAIL SENT SUCCESSFULLY"
    );

    console.log(
      "Message ID:",
      info.messageId
    );

    console.log(
      "Accepted:",
      info.accepted
    );

    console.log(
      "Rejected:",
      info.rejected
    );

    console.log(
      "================================="
    );

    return info;

  } catch (error) {

    console.error(
      "SEND INVOICE EMAIL ERROR:",
      error
    );

    throw error;
  }
};

module.exports = sendInvoiceEmail;