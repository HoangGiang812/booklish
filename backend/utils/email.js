// utils/email.js
const nodemailer = require('nodemailer');

let transporter = null;
function getTransporter() {
  if (transporter) return transporter;
  if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT || 587),
      secure: false,
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    });
  } else {
    transporter = { sendMail: async (opts) => {
      console.log('\n--- EMAIL MOCK ---');
      console.log('To:', opts.to);
      console.log('Subject:', opts.subject);
      console.log('Text:', opts.text || '');
      console.log('HTML:', opts.html || '');
      console.log('--- END EMAIL ---\n');
      return true;
    }};
  }
  return transporter;
}

async function send(to, subject, { html, text } = {}) {
  const t = getTransporter();
  const from = process.env.EMAIL_FROM || 'Booklish <no-reply@booklish.local>';
  return t.sendMail({ from, to, subject, html, text });
}

module.exports = { send };
