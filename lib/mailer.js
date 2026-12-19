// Trimitere email (confirmare cont, resetare parolă).
// Cu BREVO_API_KEY + MAIL_FROM în .env trimite prin Brevo (furnizor UE, plan gratuit 300 emailuri/zi).
// Fără ele, linkul se afișează în consola serverului — suficient pentru teste locale.
const BREVO_API_KEY = process.env.BREVO_API_KEY || '';
const MAIL_FROM = process.env.MAIL_FROM || '';
const MAIL_FROM_NAME = process.env.MAIL_FROM_NAME || 'Dream Route';

const mailEnabled = !!(BREVO_API_KEY && MAIL_FROM);

async function sendMail(to, subject, text, html, { replyTo } = {}) {
  if (!mailEnabled) {
    console.log(`\n📧 [email neconfigurat — doar în consolă] Către: ${to}\n   Subiect: ${subject}\n   ${text.replace(/\n/g, '\n   ')}\n`);
    return { logged: true };
  }
  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': BREVO_API_KEY, 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({
      sender: { email: MAIL_FROM, name: MAIL_FROM_NAME },
      to: [{ email: to }],
      ...(replyTo ? { replyTo: { email: replyTo } } : {}),
      subject,
      textContent: text,
      htmlContent: html || `<p>${text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>')}</p>`
    })
  });
  if (!r.ok) {
    const body = await r.text().catch(() => '');
    throw new Error(`Brevo ${r.status}: ${body.slice(0, 200)}`);
  }
  return { sent: true };
}

module.exports = { sendMail, mailEnabled };
