const nodemailer = require('nodemailer');

/**
 * Sends an email using Nodemailer
 * @param {object} options - Email options { email, subject, message }
 */
const sendEmail = async (options) => {
  // Check if SMTP configs are missing
  if (
    !process.env.EMAIL_HOST ||
    !process.env.EMAIL_USER ||
    !process.env.EMAIL_PASS
  ) {
    console.log('\n==================================================');
    console.log('📬 [EMAIL MOCK SERVICE] SMTP Credentials Missing!');
    console.log(`To: ${options.email}`);
    console.log(`Subject: ${options.subject}`);
    console.log('Message Content:');
    console.log(options.message);
    console.log('==================================================\n');
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT || 2525,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"Online Book Store" <noreply@bookstore.com>`,
      to: options.email,
      subject: options.subject,
      html: options.message,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully: ${info.messageId}`);
  } catch (error) {
    console.error('Nodemailer error:', error.message);
    // Log message as fallback instead of throwing error to prevent server crash
    console.log('\n==================================================');
    console.log('📬 [EMAIL FALLBACK LOGGER]');
    console.log(`To: ${options.email}`);
    console.log(`Subject: ${options.subject}`);
    console.log('==================================================\n');
  }
};

module.exports = sendEmail;
