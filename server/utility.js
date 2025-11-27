import bcrypt from "bcryptjs";
import { transporter, transporter2, transporter3 } from "./config/email.js";
import { generateAttendeePDF } from "./controllers/bazaarController.js";
import { verifying_token } from "./models/verifyingToken.js";
<<<<<<< Updated upstream
import buildReceiptPDF, { buildUserReceiptPDF } from "./recieptutil.js";
import { generateAttendeePDF } from "./controllers/bazaarController.js";
=======
import buildReceiptPDF from "./recieptutil.js";
>>>>>>> Stashed changes

async function sendVerificationEmail(email) {
  try {
    const token = await bcrypt.hash(email, 10);
    const safe_token = token.replaceAll("/", "").replaceAll(".", "");
    await verifying_token.create({ email: email, token: safe_token });

    await transporter.sendMail({
      from: process.env.VERIFYING_EMAIL,
      to: email,
      subject: "Verify GUC Event Management Account",
      text:
        "Please press the following link to verify your account: http://localhost:5173/verify-account/?token=" +
        safe_token,
    });
    return { success: "Sent verification email successfully" };
  } catch (err) {
    return {
      message:
        "An error occurred while sending verification email, please contact an admin",
    };
  }
}

async function sendCancellationEmail(email) {
  try {
    await transporter2.sendMail({
      from: process.env.EMAIL,
      to: email,
      subject: "Gym Session Cancellation",
      text: "A gym session you signed up for has been canceled.",
    });
  } catch (err) {
    return {
      message:
        "An error occurred while sending cancellation email, please contact an admin",
    };
  }
}

async function sendEditEmail(email) {
  try {
    await transporter2.sendMail({
      from: process.env.EMAIL,
      to: email,
      subject: "Gym Session Update",
      text: "A gym session you signed up for has been updated.",
    });
  } catch (err) {
    return {
      message:
        "An error occurred while sending update email, please contact an admin",
    };
  }
}

async function sendNotificationEmail(email, isAccepted) {
  try {
    if (isAccepted === true) {
      await transporter3.sendMail({
        from: process.env.OFFICIAL_EMAIL,
        to: email,
        subject: "Participation Request Accepted",
        text: "Your participation request for a bazaar or booth has been accepted. Please note that a fee is due in 3 days upon the sending of this email. Please check your account or head to the financials section for more details.",
      });
    } else {
      await transporter3.sendMail({
        from: process.env.OFFICIAL_EMAIL,
        to: email,
        subject: "Participation Request Rejected",
        text: "Your participation request for a bazaar or booth has been rejected. We apologize for any inconvenience.",
      });
    }
  } catch (err) {
    return {
      message:
        "An error occurred while sending notification email, please contact an admin",
    };
  }
}

async function sendPaymentReciptEmail(email, invoice) {
  try {
    const pdf = await buildReceiptPDF(invoice);
    await transporter3.sendMail({
      from: process.env.OFFICIAL_EMAIL,
      to: email,
      subject: "Your Payment Receipt",
      text: `Your payment of ${invoice.fee} L.E has been received. Please find a payment receipt attached. Thank you for your prompt payment.`,
      attachments: [
        {
          filename: `receipt-${invoice._id || "invoice"}.pdf`,
          content: pdf,
          contentType: "application/pdf",
        },
      ],
    });
  } catch (err) {
    return {
      message:
        "An error occurred while sending payment receipt email, please contact an admin",
    };
  }
}

async function sendQRCodeEmail(email, qrCodes) {
  try {
    console.log("Preparing to send QR code email to:", email);
    const pdfDoc = await generateAttendeePDF(qrCodes);
    await transporter3.sendMail({
      from: process.env.OFFICIAL_EMAIL,
      to: email,
      subject: "Your Booth QR Codes",
      text: "Please find your QR codes attached.",
      attachments: [
        {
          filename: `attendee-qrcodes.pdf`,
          content: pdfDoc,
          contentType: "application/pdf",
        },
      ],
    });
  } catch (err) {
    return {
      message:
        "An error occurred while sending QR code email, please contact an admin",
    };
  }
}

<<<<<<< Updated upstream
async function sendUserPaymentReciptEmail(email, transaction){
    try {
        const pdf = await buildUserReceiptPDF(transaction);
        const amount = transaction.amount * -1;
        await transporter3.sendMail({
            from: process.env.OFFICIAL_EMAIL,
            to: email,
            subject: `${transaction.event_name} Registration Payment Receipt`,
            text: `Your payment of ${amount} USD has been received. Please find a payment receipt attached.`,
            attachments: [{
                filename: `receipt-${transaction._id || "invoice"}.pdf`,
                content: pdf,
                contentType: "application/pdf",
                },
            ],

        });
    } catch (err) {
        return { message : "An error occurred while sending payment receipt email, please contact an admin" }
    }
}

<<<<<<< HEAD
async function sendCertificateEmail(email, certificate){
    try{
        await transporter.sendMail({
            from: process.env.OFFICIAL_EMAIL,
            to: email,
            subject: `Certificate of Completion`,
            text: `Congratulations on completing your workshop, kindly find attached your certificate of completion`,
            attachments: [{
                filename: `Completion Certificate.png`,
                content: certificate
                }
            ]
        });
    }catch(err){
        return { message: "An error occurred while sending certificate email, please contact an admin" }
    }
}

export { sendVerificationEmail, sendCancellationEmail, sendEditEmail, sendNotificationEmail, sendPaymentReciptEmail, sendQRCodeEmail, sendUserPaymentReciptEmail, sendCertificateEmail };
export default { sendVerificationEmail, sendCancellationEmail, sendEditEmail, sendNotificationEmail, sendPaymentReciptEmail, sendQRCodeEmail, sendCertificateEmail };
=======
export { sendVerificationEmail, sendCancellationEmail, sendEditEmail, sendNotificationEmail, sendPaymentReciptEmail, sendQRCodeEmail, sendUserPaymentReciptEmail };
export default { sendVerificationEmail, sendCancellationEmail, sendEditEmail, sendNotificationEmail, sendPaymentReciptEmail, sendQRCodeEmail };
=======
async function sendDeleteCommentEmail(email) {
  try {
    console.log("Preparing to send QR code email to:", email);
    await transporter3.sendMail({
      from: process.env.OFFICIAL_EMAIL,
      to: email,
      subject: "Deleted Comment",
      text: "Your Comment Has Been Deleted For Being Inappropriate",
    });
  } catch (err) {
    return {
      message:
        "An error occurred while sending deleted comment email, please contact an admin",
    };
  }
}

export {
  sendCancellationEmail,
  sendDeleteCommentEmail,
  sendEditEmail,
  sendNotificationEmail,
  sendPaymentReciptEmail,
  sendQRCodeEmail,
  sendVerificationEmail,
};
export default {
  sendVerificationEmail,
  sendCancellationEmail,
  sendEditEmail,
  sendNotificationEmail,
  sendPaymentReciptEmail,
  sendQRCodeEmail,
  sendDeleteCommentEmail,
};
>>>>>>> Stashed changes
>>>>>>> 6106370 (comment deleting)
