const nodemailer = require('nodemailer');
const env = require('../config/env');

let transporter;

const canSendEmails = () => {
  return Boolean(env.mail.host && env.mail.user && env.mail.pass);
};

const getTransporter = () => {
  if (!canSendEmails()) {
    return null;
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.mail.host,
      port: env.mail.port,
      secure: env.mail.secure,
      auth: {
        user: env.mail.user,
        pass: env.mail.pass,
      },
    });
  }

  return transporter;
};

const sendPasswordResetEmail = async ({ to, resetUrl }) => {
  const currentTransporter = getTransporter();

  if (!currentTransporter) {
    console.warn('SMTP non configuré: email de reset non envoyé');
    return false;
  }

  await currentTransporter.sendMail({
    from: env.mail.from,
    to,
    subject: 'Réinitialisation de votre mot de passe',
    text: `Bonjour,\n\nPour réinitialiser votre mot de passe, cliquez sur ce lien : ${resetUrl}\n\nCe lien expire dans ${env.passwordReset.expiresMinutes} minutes.`,
    html: `
      <p>Bonjour,</p>
      <p>Pour réinitialiser votre mot de passe, cliquez sur ce lien :</p>
      <p><a href="${resetUrl}">${resetUrl}</a></p>
      <p>Ce lien expire dans ${env.passwordReset.expiresMinutes} minutes.</p>
    `,
  });

  return true;
};

module.exports = {
  sendPasswordResetEmail,
};
