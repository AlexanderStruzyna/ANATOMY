import { env } from 'cloudflare:workers';

export async function sendCode(email, code) {
  const shown = code.slice(0, 3) + ' ' + code.slice(3);
  try {
    await env.EMAIL.send({
      to: email,
      from: { email: env.MAIL_FROM, name: 'Anatomy+' },
      replyTo: 'support@evbohealth.com',
      subject: `${shown} is your Anatomy+ sign-in code`,
      text: `Your Anatomy+ sign-in code is ${shown}\n\nIt works once, for 10 minutes. If you did not ask for it, you can ignore this email.\n\nEvidence Based Outcomes LLC\nsupport@evbohealth.com`,
      html: `<!doctype html><html lang="en"><body style="margin:0;padding:32px 16px;background:#f1f3f4;font-family:Helvetica,Arial,sans-serif;color:#14181c">
<div style="max-width:440px;margin:0 auto;background:#ffffff;border-radius:14px;padding:32px">
<p style="margin:0 0 20px;font-size:18px;font-weight:bold">Anatomy+</p>
<p style="margin:0 0 12px;font-size:16px;line-height:1.5">Your sign-in code:</p>
<p style="margin:0 0 20px;font-size:34px;font-weight:bold;letter-spacing:4px">${shown}</p>
<p style="margin:0;font-size:15px;line-height:1.5;color:#4d5861">It works once, for 10 minutes. If you did not ask for it, you can ignore this email.</p>
</div>
<p style="max-width:440px;margin:18px auto 0;font-size:13px;color:#5b6670;text-align:center">Evidence Based Outcomes LLC &middot; support@evbohealth.com</p>
</body></html>`,
    });
  } catch (e) {
    // no address in the log
    console.error('sign-in email not sent:', e && (e.code || e.message));
  }
}
