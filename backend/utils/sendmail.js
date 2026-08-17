const { BrevoClient } = require("@getbrevo/brevo");

const brevo = new BrevoClient({
  apiKey: process.env.BREVO_API_KEY,
});

// =====================================================
// SEND EMAIL USING BREVO API
// =====================================================

const sendEmail = async (
  to,
  subject,
  text,
  html = "",
  attachments = []
) => {
  try {
    // Convert Nodemailer-style attachments
    // into Brevo API attachments
    const brevoAttachments = attachments.map((attachment) => ({
      name: attachment.filename,
      content: Buffer.isBuffer(attachment.content)
        ? attachment.content.toString("base64")
        : Buffer.from(attachment.content).toString("base64"),
    }));

    const emailData = {
      sender: {
        name: process.env.BREVO_SENDER_NAME || "MERN ECOM",
        email: process.env.BREVO_SENDER_EMAIL,
      },

      to: [
        {
          email: to,
        },
      ],

      subject,

      textContent: text,

      htmlContent: html || `<p>${text}</p>`,
    };

    // Only add attachments if there are any
    if (brevoAttachments.length > 0) {
      emailData.attachment = brevoAttachments;
    }

    const result =
      await brevo.transactionalEmails.sendTransacEmail(
        emailData
      );

    console.log("EMAIL SENT SUCCESSFULLY");
    console.log("Message ID:", result.messageId);

    return result;

  } catch (error) {

    console.error(
      "BREVO EMAIL ERROR:",
      error.message || error
    );

    throw error;
  }
};

module.exports = sendEmail;