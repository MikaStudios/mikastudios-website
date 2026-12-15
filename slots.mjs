import { db, json } from '../lib.mjs';
export default async () => {
  const { data, error } = await db().from('slots').select('slot').or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`);
  return error ? json([], 500) : json(data.map(r => r.slot));
};
export const config = { path: '/api/slots' };
