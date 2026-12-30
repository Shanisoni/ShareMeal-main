import FormData from 'form-data';
import Mailgun from 'mailgun.js';

export const isMailReady = () =>
  Boolean(process.env.MAILGUN_API_KEY && process.env.MAILGUN_DOMAIN);

export function getClient() {
  const mailgun = new Mailgun(FormData);

  return mailgun.client({
    username: 'api',
    key: process.env.MAILGUN_API_KEY,
  });
}
