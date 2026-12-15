import { db, host, sign, enc, email } from '../lib.mjs';
// Payfast calls this after a payment. A booking is confirmed only here.
export default async req => {
  const all = [...new URLSearchParams(await req.text())];
  const pairs = all.filter(([k]) => k !== 'signature'), p = Object.fromEntries(all);
  if (sign(pairs) !== p.signature || p.merchant_id !== process.env.PAYFAST_MERCHANT_ID) return new Response('Bad signature', { status: 400 });
  const check = await fetch(`${host}/eng/query/validate`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: pairs.map(([k, v]) => `${k}=${enc(v)}`).join('&') });
  if ((await check.text()).trim() !== 'VALID') return new Response('Not verified', { status: 400 });
  if (p.payment_status !== 'COMPLETE') return new Response('OK');
  const d = db();
  const { data: bk, error } = await d.from('bookings').select().eq('id', p.m_payment_id).single();
  if (error || Math.abs(+p.amount_gross - +bk.deposit) > 0.01) return new Response('Mismatch', { status: 400 });
  if (bk.status !== 'pending') return new Response('OK');
  const b = bk.details;
  await d.from('slots').delete().lt('expires_at', new Date().toISOString());
  await d.from('slots').upsert(b.slots.map(slot => ({ slot, booking_id: bk.id, expires_at: null })), { ignoreDuplicates: true });
  await d.from('slots').update({ expires_at: null }).eq('booking_id', bk.id);
  const { data: mine } = await d.from('slots').select('slot').eq('booking_id', bk.id);
  const clash = mine.length < b.slots.length; // paid after the hold ran out and someone else took it
  await d.from('bookings').update({ status: clash ? 'clash' : 'paid' }).eq('id', bk.id);
  const summary = `${b.services.join(', ')}\n${b.slots.join('\n')}\nDeposit paid: R${bk.deposit}. Balance: R${(bk.total - bk.deposit).toFixed(2)}.`;
  await email(b.email, clash ? 'We need to reschedule your booking' : 'Your Mikastudios booking is confirmed',
    clash ? `Your payment arrived after your time was released. We will contact you to arrange another.\n\n${summary}`
      : `${summary}\n\n${b.house ? `We will come to: ${b.address}` : `Studio address: ${process.env.STUDIO_ADDRESS}`}\n\nPlease arrive on time. The grace period is 15 minutes and deposits are non-refundable.`);
  await email(process.env.OWNER_EMAIL, clash ? 'ACTION NEEDED: paid booking clash' : 'New paid booking',
    `${summary}\n\nName: ${b.name || '-'}\nPhone: ${b.phone}\nEmail: ${b.email}\nHouse call: ${b.house ? b.address : 'no'}\nNotes: ${b.note || '-'}\nPhotos: Supabase > Storage > inspo > ${bk.id}`);
  return new Response('OK');
};
export const config = { path: '/api/notify' };
