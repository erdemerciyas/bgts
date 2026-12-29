const nodemailer = require('nodemailer');
const { OAuth2Client } = require('google-auth-library');

const gmailKeys = ['GMAIL_CLIENT_ID', 'GMAIL_CLIENT_SECRET', 'GMAIL_REFRESH_TOKEN', 'GMAIL_USER'];
const hasGmail = (env) => gmailKeys.some((key) => !!env[key]);

function createMail(env) {
  const provider = env.MAIL_PROVIDER || (hasGmail(env) ? 'gmail' : 'smtp');
  if (provider === 'gmail') {
    if (
      !gmailKeys.every((key) => env[key]?.trim()) ||
      !/^[^\s<>@,;]+@[^\s<>@,;]+$/.test(env.GMAIL_USER)
    )
      throw Error(
        'Gmail API için GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN ve GMAIL_USER gerekli.',
      );
    // BGTS sitesindeki gmail.send iznini kullan. Bu istemci erişim belirtecini yeniler.
    const client = new OAuth2Client(env.GMAIL_CLIENT_ID, env.GMAIL_CLIENT_SECRET);
    client.setCredentials({ refresh_token: env.GMAIL_REFRESH_TOKEN });
    // Nodemailer burada yalnızca MIME mesajını oluşturur. SMTP bağlantısı açılmaz.
    const mime = nodemailer.createTransport({
      streamTransport: true,
      buffer: true,
      newline: 'windows',
    });
    return async (message) => {
      const { message: bytes } = await mime.sendMail({
        ...message,
        from: { name: 'BGTS Tombala', address: env.GMAIL_USER },
        textEncoding: 'base64',
      });
      await client.request({
        method: 'POST',
        url: 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
        data: { raw: bytes.toString('base64url') },
        timeout: 20000,
        retry: false,
      });
    };
  }
  if (provider !== 'smtp') throw Error('MAIL_PROVIDER gmail veya smtp olmalı.');
  const port = Number(env.SMTP_PORT || 587);
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS || !env.SMTP_FROM)
    throw Error('Gmail API veya SMTP gönderim ayarları gerekli.');
  const smtp = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port,
    secure: port === 465,
    requireTLS: true,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    connectionTimeout: 12000,
    socketTimeout: 20000,
  });
  return (message) => smtp.sendMail({ ...message, from: env.SMTP_FROM });
}
module.exports = { createMail, hasGmail };
