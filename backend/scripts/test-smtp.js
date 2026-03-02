const nodemailer = require('nodemailer');
require('dotenv').config();

const requiredVars = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS'];
const missing = requiredVars.filter((name) => !process.env[name]);

if (missing.length > 0) {
  console.error(`❌ SMTP incomplet. Variables manquantes: ${missing.join(', ')}`);
  process.exit(1);
}

const secure = process.env.SMTP_SECURE === 'true';
const to = process.env.SMTP_TEST_TO || process.env.SMTP_USER;

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

(async () => {
  await transporter.verify();
  console.log('✅ Connexion SMTP validée');

  const result = await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject: 'Test SMTP - Jardin Co',
    text: 'Email de test SMTP envoyé avec succès.',
  });

  console.log(`✅ Email de test envoyé vers ${to}`);
  console.log(`Message ID: ${result.messageId}`);
})().catch((error) => {
  console.error('❌ Échec test SMTP:', error.message);
  process.exit(1);
});
