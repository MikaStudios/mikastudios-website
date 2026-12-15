import { createClient } from '@supabase/supabase-js';
import crypto from 'node:crypto';
const e = process.env;
export const db = () => createClient(e.SUPABASE_URL, e.SUPABASE_SERVICE_KEY);
export const host = e.PAYFAST_LIVE === 'true' ? 'https://www.payfast.co.za' : 'https://sandbox.payfast.co.za';
export const enc = v => encodeURIComponent(String(v).trim()).replace(/[!'()*~]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase()).replace(/%20/g, '+');
export const sign = pairs => crypto.createHash('md5').update(pairs.map(([k, v]) => `${k}=${enc(v)}`).join('&') + (e.PAYFAST_PASSPHRASE ? `&passphrase=${enc(e.PAYFAST_PASSPHRASE)}` : '')).digest('hex');
export const json = (body, status = 200) => Response.json(body, { status });
export async function email(to, subject, text) {
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${e.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: e.EMAIL_FROM, to, subject, text }) });
  if (!r.ok) console.error('Email failed', await r.text());
}
