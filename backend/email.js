const nodemailer = require('nodemailer');

const {
  EMAIL_HOST,
  EMAIL_PORT,
  EMAIL_SECURE,
  EMAIL_USER,
  EMAIL_PASS,
  EMAIL_FROM,
  NOTIFY_TO
} = process.env;

let transporter;
let usingTestAccount = false;

async function getTransporter() {
  if (transporter) return transporter;

  // If SMTP credentials are provided, use them. Otherwise create an Ethereal test account.
  if (EMAIL_HOST && EMAIL_USER && EMAIL_PASS) {
    transporter = nodemailer.createTransport({
      host: EMAIL_HOST,
      port: EMAIL_PORT ? Number(EMAIL_PORT) : 587,
      secure: EMAIL_SECURE === 'true' || false,
      auth: { user: EMAIL_USER, pass: EMAIL_PASS },
    });
    usingTestAccount = false;
    return transporter;
  }

  // Fall back to Ethereal test account for local testing
  const testAccount = await nodemailer.createTestAccount();
  transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: { user: testAccount.user, pass: testAccount.pass },
  });
  usingTestAccount = true;
  console.log('Using Ethereal test account:', testAccount.user);
  return transporter;
}

async function sendContactNotification(entry) {
  try {
    const t = await getTransporter();
    const to = NOTIFY_TO || EMAIL_FROM || (usingTestAccount ? undefined : 'owner@example.com');
    const subject = `New contact form message from ${entry.name}`;
    const text = `You received a new message from the portfolio contact form.\n\nName: ${entry.name}\nEmail: ${entry.email}\nSubject: ${entry.subject}\nReceived at: ${entry.receivedAt}\n\nMessage:\n${entry.message}`;
    const html = `
      <h2>New contact form submission</h2>
      <p><strong>Name:</strong> ${entry.name}</p>
      <p><strong>Email:</strong> ${entry.email}</p>
      <p><strong>Subject:</strong> ${entry.subject}</p>
      <p><strong>Received:</strong> ${entry.receivedAt}</p>
      <hr />
      <p>${entry.message.replace(/\n/g, '<br/>')}</p>
    `;

    const mailOptions = {
      from: EMAIL_FROM || `Portfolio Contact <${EMAIL_USER || (usingTestAccount ? 'ethereal@example.com' : 'no-reply@example.com')}>	`,
      to: to,
      subject,
      text,
      html,
    };

    // If using Ethereal and no NOTIFY_TO provided, send to the test account itself
    if (usingTestAccount && !to) {
      mailOptions.to = (await t.options.auth).user || undefined;
    }

    const info = await t.sendMail(mailOptions);
    const preview = nodemailer.getTestMessageUrl(info);
    if (preview) console.log('Ethereal preview URL:', preview);
    console.log('Contact notification sent:', info.messageId || info.response);
    return { info, preview, usingTestAccount };
  } catch (err) {
    console.error('Failed to send contact notification:', err && err.message ? err.message : err);
    throw err;
  }
}

module.exports = { sendContactNotification };
