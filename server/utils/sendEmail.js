const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  const gmailUser = process.env.GMAIL_USER;
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;

  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = Number(process.env.SMTP_PORT || 587);
  const smtpUser = process.env.SMTP_EMAIL;
  const smtpPass = process.env.SMTP_PASSWORD;

  let transporter;
  let fromAddress;

  if (gmailUser && gmailAppPassword) {
    transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: gmailUser.trim(),
        pass: gmailAppPassword.replace(/\s/g, ''),
      },
    });
    fromAddress = gmailUser.trim();
  } else if (
    smtpUser &&
    smtpPass &&
    smtpUser !== 'user' &&
    smtpPass !== 'password' &&
    !smtpUser.includes('your_')
  ) {
    const isGmail = (smtpHost || '').toLowerCase().includes('gmail');
    transporter = nodemailer.createTransport({
      host: smtpHost || 'smtp.gmail.com',
      port: isGmail ? 465 : smtpPort,
      secure: isGmail || smtpPort === 465,
      auth: {
        user: smtpUser.trim(),
        pass: isGmail ? smtpPass.replace(/\s/g, '') : smtpPass,
      },
    });
    fromAddress = process.env.FROM_EMAIL && !process.env.FROM_EMAIL.includes('noreply@rookierise.com')
      ? process.env.FROM_EMAIL
      : smtpUser.trim();
  } else {
    throw new Error(
      'Gmail SMTP credentials are not configured. Set GMAIL_USER and GMAIL_APP_PASSWORD (or SMTP_HOST=smtp.gmail.com, SMTP_EMAIL, SMTP_PASSWORD) in server/.env.'
    );
  }

  const message = {
    from: `${process.env.FROM_NAME || 'RookieRise'} <${fromAddress}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    ...(options.html ? { html: options.html } : {}),
  };

  const info = await transporter.sendMail(message);
  console.log('Message sent: %s', info.messageId);
  return info;
};

module.exports = sendEmail;
