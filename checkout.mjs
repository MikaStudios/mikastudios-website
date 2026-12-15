import S from '../../public/prices.js';
import { db, host, sign, json } from '../lib.mjs';
const prices = Object.fromEntries(Object.values(S).flatMap(l => l.split(',').map(x => x.split(':'))));
export default async req => {
  if (req.method !== 'POST') return json({ error: 'Not allowed' }, 405);
  const b = await req.json().catch(() => null);
  const today = new Date(Date.now() + 2 * 36e5).toISOString().slice(0, 10); // South African date
  const ok = b && b.services?.length && b.services.every(n => Object.hasOwn(prices, n))
    && b.slots?.length && b.slots.length <= 7 && new Set(b.slots).size === b.slots.length
    && b.slots.every(s => /^\d{4}-\d\d-\d\d (0[7-9]|1\d):00$/.test(s) && s.slice(0, 10) > today)
    && [0, 650, 900].includes(b.house) && (!b.house || b.address?.trim()) && /^\S+@\S+\.\S+$/.test(b.email) && b.phone?.trim();
  if (!ok) return json({ error: 'Please check your booking details.' }, 400);
  // The server works out the price; the browser's total is never trusted.
  let total = b.services.reduce((a, n) => a + +prices[n], b.house);
  for (const s of b.slots) { const h = +s.slice(11, 13); total += h < 8 ? 200 : h > 18 ? 250 : 0; }
  const deposit = (total / 2).toFixed(2), id = crypto.randomUUID(), d = db();
  const { photos = [], ...details } = b;
  const saved = await d.from('bookings').insert({ id, details, total, deposit });
  if (saved.error) return json({ error: 'Could not save the booking.' }, 500);
  await d.from('slots').delete().lt('expires_at', new Date().toISOString());
  const expires_at = new Date(Date.now() + 15 * 6e4).toISOString();
  const held = await d.from('slots').insert(b.slots.map(slot => ({ slot, booking_id: id, expires_at })));
  if (held.error) return json({ error: 'That time has just been taken. Please choose another.' }, 409);
  for (const [i, p] of photos.slice(0, 3).entries())
    await d.storage.from('inspo').upload(`${id}/${i}.jpg`, Buffer.from(String(p).split(',')[1] || '', 'base64'), { contentType: 'image/jpeg' });
  const site = process.env.SITE_URL;
  const fields = [['merchant_id', process.env.PAYFAST_MERCHANT_ID], ['merchant_key', process.env.PAYFAST_MERCHANT_KEY],
    ['return_url', `${site}/?payment=success`], ['cancel_url', `${site}/?payment=cancelled`], ['notify_url', `${site}/api/notify`],
    ['email_address', b.email.trim()], ['m_payment_id', id], ['amount', deposit], ['item_name', 'Mikastudios booking deposit']];
  return json({ url: `${host}/eng/process`, fields: [...fields, ['signature', sign(fields)]] });
};
export const config = { path: '/api/checkout' };
