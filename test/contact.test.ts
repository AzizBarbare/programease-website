import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { onRequestPost } from '../functions/contact.ts';

/** D1 imité avec SQLite ; aucun serveur mail n'écoute : une demande acceptée finit donc en 500. */
function setup(vars = {}) {
  const db = new DatabaseSync(':memory:');
  const prepare = (sql: string, values: unknown[] = []) => ({ bind: (...v: unknown[]) => prepare(sql, v), run: () => ({ meta: { changes: Number(db.prepare(sql).run(...(values as string[])).changes) } }) });
  const env = { DB: { prepare, batch: async (list: { run(): unknown }[]) => list.map((s) => s.run()) }, CONTACT_TO: 'a@example.com', CONTACT_FROM: 'b@example.com', SMTP_HOST: '127.0.0.1', SMTP_PORT: '1', ...vars };
  return async (body: unknown, ip = '1.1.1.1', origin = 'https://site.test') =>
    (await onRequestPost({ env: env as never, request: new Request('https://site.test/contact', { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': ip }, body: JSON.stringify(body) }) })).status;
}
const good = { name: 'Zoé', email: 'zoe@example.com', message: 'Bonjour' };

test('refuse un autre site et les données invalides', async () => {
  const send = setup();
  assert.equal(await send(good, '1.1.1.1', 'https://evil.test'), 403);
  assert.equal(await send({ ...good, email: 'a@b.co\r\nBcc: x@y.co' }), 422);
  assert.equal(await send({ ...good, message: '' }), 422);
  assert.equal(await send({ robot: true }), 200);
});

test('limite par visiteur, puis pour tout le site', async () => {
  const send = setup({ CONTACT_MAX_PER_IP: '2', CONTACT_MAX_PER_DAY: '3', CONTACT_WINDOW_MINUTES: 'abc' });
  const codes = [];
  for (const ip of ['A', 'A', 'A', 'B', 'B']) codes.push(await send(good, ip));
  assert.deepEqual(codes, [500, 500, 429, 500, 429]);
});
