import { createTransport } from 'nodemailer';

/** Reçoit le formulaire de démo et l'envoie par e-mail (Cloudflare Pages Functions, adresse `/contact`). */

interface Env {
  DB: { prepare(sql: string): Statement; batch(statements: Statement[]): Promise<{ meta: { changes: number } }[]> };
  CONTACT_TO: string;
  CONTACT_CC?: string;
  CONTACT_FROM: string;
  SMTP_HOST: string;
  SMTP_PORT: string;
  SMTP_USER?: string;
  SMTP_PASSWORD?: string;
  CONTACT_MAX_PER_IP?: string;
  CONTACT_WINDOW_MINUTES?: string;
  CONTACT_MAX_PER_DAY?: string;
}
interface Statement { bind(...values: unknown[]): Statement }

const DAY = 86_400;
const reply = (status: number, success = false) =>
  Response.json({ success }, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });

/** Une limite absente ou invalide reprend sa valeur par défaut : elle ne peut pas être coupée par oubli. */
const limit = (value: string | undefined, fallback: number) => (Number(value) > 0 ? Number(value) : fallback);

/** Compte la demande si le visiteur et le site sont sous leurs limites. Une seule requête SQL : une rafale ne passe pas. */
async function allowed(env: Env, ip: string): Promise<boolean> {
  const now = Math.floor(Date.now() / 1000);
  const span = limit(env.CONTACT_WINDOW_MINUTES, 10) * 60;
  const results = await env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS sends (ip TEXT NOT NULL, at INTEGER NOT NULL)'),
    env.DB.prepare('DELETE FROM sends WHERE at <= ?').bind(now - Math.max(DAY, span)),
    env.DB.prepare(
      `INSERT INTO sends (ip, at) SELECT ?1, ?2
       WHERE (SELECT COUNT(*) FROM sends WHERE ip = ?1 AND at > ?3) < ?4 AND (SELECT COUNT(*) FROM sends WHERE at > ?5) < ?6`,
    ).bind(ip, now, now - span, limit(env.CONTACT_MAX_PER_IP, 5), now - DAY, limit(env.CONTACT_MAX_PER_DAY, 100)),
  ]);
  return results[2].meta.changes === 1;
}

export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  try {
    // Seul le site lui-même peut appeler cette adresse.
    if (request.headers.get('Origin') !== new URL(request.url).origin) return reply(403);
    if (!request.headers.get('Content-Type')?.startsWith('application/json')) return reply(415);
    if (Number(request.headers.get('Content-Length')) > 20_000) return reply(413);
    const body = await request.text();
    if (body.length > 20_000) return reply(413);

    let data: Record<string, unknown> | null;
    try {
      data = JSON.parse(body);
    } catch {
      return reply(400);
    }
    if (!data || typeof data !== 'object') return reply(400);
    const text = (key: string) => (typeof data[key] === 'string' ? data[key].trim() : '');
    // Une seule ligne pour ce qui finit dans un en-tête d'e-mail.
    const line = (key: string) => text(key).replace(/[\p{C}\s]+/gu, ' ').trim();
    const name = line('name'), company = line('company'), email = text('email'), message = text('message');

    // Piège à robots rempli : on répond comme si tout allait bien.
    if (data['robot']) return reply(200, true);
    if (!name || name.length > 120 || company.length > 160 || !message || message.length > 5000
      || email.length > 254 || !/^[^\s@<>"(),:;]+@[^\s@<>"(),:;]+\.[a-z0-9-]{2,}$/i.test(email)) return reply(422);
    if (!(await allowed(env, request.headers.get('CF-Connecting-IP') ?? ''))) return reply(429);

    const port = Number(env.SMTP_PORT);
    const transport = createTransport({
      host: env.SMTP_HOST, port, secure: port === 465, connectionTimeout: 15_000, greetingTimeout: 15_000, socketTimeout: 15_000,
      ...(env.SMTP_USER && { requireTLS: port !== 465, auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD } }),
    });
    await transport.sendMail({
      from: { name: 'Site ProgramEase', address: env.CONTACT_FROM },
      to: env.CONTACT_TO,
      cc: env.CONTACT_CC,
      replyTo: { name, address: email },
      subject: `Demande de démo - ${name}`,
      text: `Nom : ${name}\nE-mail : ${email}\nEntreprise : ${company || 'non indiquée'}\n\n${message}\n`,
    });
    return reply(200, true);
  } catch (error) {
    // Le détail reste dans le journal Cloudflare.
    console.error('contact :', error instanceof Error ? error.message : error);
    return reply(500);
  }
}
