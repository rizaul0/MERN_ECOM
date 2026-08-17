const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: false, // port 587 uses STARTTLS
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

// Test SMTP connection when server starts
transporter.verify((error, success) => {
  if (error) {
    console.error("EMAIL TRANSPORTER ERROR:", error);
  } else {
    console.log("EMAIL TRANSPORTER READY");
  }
});

const sendEmail = async (
  to,
  subject,
  text,
  html = "",
  attachments = []
) => {
  const mailOptions = {
    from: `"MERN ECOM" <${process.env.SMTP_USER}>`,
    to,
    subject,
    text,
    html,
    attachments,
  };

  const info = await transporter.sendMail(mailOptions);

  console.log("EMAIL SENT SUCCESSFULLY");
  console.log("Message ID:", info.messageId);
  console.log("Accepted:", info.accepted);
  console.log("Rejected:", info.rejected);

  return info;
};

module.exports = sendEmail;