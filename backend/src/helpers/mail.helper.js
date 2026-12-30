import { getClient, isMailReady } from '../config/mail.config.js';

/** Never throws: a mail problem must not undo a paid order. */
export const sendEmailReceipt = async (order, user) => {
  if (!isMailReady()) return;
  const domain = process.env.MAILGUN_DOMAIN;

  try {
    await getClient().messages.create(domain, {
      from: process.env.MAIL_FROM || `ShareMeal <orders@${domain}>`,
      to: user.email,
      subject: `Your ShareMeal order ${order.id}`,
      html: getReceiptHtml(order),
    });
  } catch (error) {
    console.error(`Email for order ${order.id} was not sent:`, error.message);
  }
};

const escapeHtml = value =>
  String(value).replace(
    /[&<>"']/g,
    character =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        character
      ]
  );

const money = amount => `$${amount.toFixed(2)}`;

const getReceiptHtml = order => {
  const rows = order.items
    .map(
      item => `
        <tr>
          <td>${escapeHtml(item.name)}</td>
          <td>${money(item.price / item.quantity)}</td>
          <td>${item.quantity}</td>
          <td>${money(item.price)}</td>
        </tr>`
    )
    .join('');

  return `
  <html>
    <head>
      <style>
        table { border-collapse: collapse; max-width: 35rem; width: 100%; }
        th, td { text-align: left; padding: 8px; }
        th { border-bottom: 1px solid #dddddd; }
      </style>
    </head>
    <body>
      <h1>Order confirmed</h1>
      <p>Dear ${escapeHtml(order.name)},</p>
      <p>Thank you for using ShareMeal! We have received your order.</p>
      <p><strong>Tracking ID:</strong> ${order.id}</p>
      <p><strong>Order date:</strong> ${order.createdAt
        .toISOString()
        .replace('T', ' ')
        .slice(0, 16)} UTC</p>
      <h2>Order details</h2>
      <table>
        <thead>
          <tr><th>Item</th><th>Unit price</th><th>Quantity</th><th>Total</th></tr>
        </thead>
        <tbody>${rows}</tbody>
        <tfoot>
          <tr>
            <td colspan="3"><strong>Total:</strong></td>
            <td>${money(order.totalPrice)}</td>
          </tr>
        </tfoot>
      </table>
      <p><strong>Address:</strong> ${escapeHtml(order.address)}</p>
    </body>
  </html>`;
};
