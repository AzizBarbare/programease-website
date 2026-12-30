import { connect, type TLSSocket } from 'node:tls';
import { createTransport } from 'nodemailer';

/** Reçoit le formulaire de démo et l'envoie par e-mail (Cloudflare Pages Functions, adresse `/contact`). */

interface Env {
  CONTACT_TO: string;
  CONTACT_CC?: string;
  CONTACT_FROM: string;
  SMTP_HOST: string;
  SMTP_PORT: string;
  SMTP_USER: string;
  SMTP_PASSWORD: string;
  CONTACT_MAX_PER_IP?: string;
  CONTACT_WINDOW_MINUTES?: string;
  CONTACT_MAX_PER_DAY?: string;
}

const DAY = 86_400;
const reply = (status: number, success = false, error?: string) =>
  Response.json({ success, error }, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });

/** Une limite absente ou invalide reprend sa valeur par défaut : elle ne peut pas être coupée par oubli. */
const limit = (value: string | undefined, fallback: number) => (Number(value) > 0 ? Number(value) : fallback);

/** Heures des derniers envois, par compteur. */
const memory = new Map<string, number[]>();

/**
 * Compte la demande si le visiteur et le site sont sous leurs limites, sans base de données.
 * shortcut: chaque centre Cloudflare compte de son côté ; passer à D1 ou à Turnstile si des robots en profitent.
 */
async function allowed(env: Env, ip: string): Promise<boolean> {
  const cache = await caches.open('contact');
  const counters = [
    { url: `https://contact.invalid/ip/${encodeURIComponent(ip)}`, max: limit(env.CONTACT_MAX_PER_IP, 5), seconds: limit(env.CONTACT_WINDOW_MINUTES, 10) * 60 },
    { url: 'https://contact.invalid/total', max: limit(env.CONTACT_MAX_PER_DAY, 100), seconds: DAY },
  ];
  const cached = await Promise.all(counters.map(async ({ url }) => ((await (await cache.match(url))?.json()) ?? []) as number[]));
  // Aucune attente entre la lecture de `memory` et son écriture : une rafale ne passe pas.
  const now = Date.now();
  const recent = counters.map(({ url, seconds }, i) => [...new Set([...cached[i], ...(memory.get(url) ?? [])])].filter((at) => at > now - seconds * 1000));
  if (recent.some((times, i) => times.length >= counters[i].max)) return false;
  // La décimale distingue deux envois de la même milliseconde.
  const at = now + Math.random();
  await Promise.all(counters.map(({ url, seconds }, i) => {
    const times = [...recent[i], at];
    memory.set(url, times);
    return cache.put(url, Response.json(times, { headers: { 'Cache-Control': `max-age=${seconds}` } }));
  }));
  return true;
}

/** Connexion TLS directe (port 465), par nom : nodemailer se connecte par adresse IP, ce que Cloudflare refuse en TLS. */
function openSocket(host: string, port: number): Promise<TLSSocket> {
  return new Promise((resolve, reject) => {
    const socket = connect({ host, port, servername: host }, () => { clearTimeout(timer); resolve(socket); });
    const fail = (error: Error) => { clearTimeout(timer); socket.destroy(); reject(error); };
    const timer = setTimeout(() => fail(Object.assign(new Error('serveur SMTP injoignable'), { code: 'ETIMEDOUT' })), 15_000);
    socket.once('error', fail);
  });
}

/** TEMPORAIRE : compare les connexions sortantes de la production, dans le journal privé de Cloudflare. */
async function diagnose(env: Env): Promise<void> {
  const { connect: open } = await import('cloudflare:sockets' as string);
  const godaddy = 'smtpout.secureserver.net';
  const targets = [[env.SMTP_HOST, Number(env.SMTP_PORT), 'on'], [godaddy, 465, 'on'], [godaddy, 465, 'off'], [godaddy, 587, 'off'], ['smtp.gmail.com', 465, 'on'], ['smtp.gmail.com', 587, 'off']] as const;
  const lines = await Promise.all(targets.map(async ([hostname, port, secureTransport]) => {
    const start = Date.now();
    try {
      const socket = open({ hostname, port }, { secureTransport });
      socket.closed.catch(() => {});
      await Promise.race([socket.opened, new Promise((_, no) => setTimeout(() => no(new Error('rien en 8 s')), 8000))]);
      return `${hostname}:${port} ${secureTransport} ouvert ${Date.now() - start} ms`;
    } catch (error) {
      return `${hostname}:${port} ${secureTransport} ECHEC ${Date.now() - start} ms ${(error as Error).message}`;
    }
  }));
  console.log('diag', JSON.stringify([env.SMTP_HOST, env.SMTP_PORT]), lines.join(' ; '));
}

export async function onRequestPost({ request, env, waitUntil }: { request: Request; env: Env; waitUntil?: (work: Promise<unknown>) => void }): Promise<Response> {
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

    const missing = (['CONTACT_TO', 'CONTACT_FROM', 'SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASSWORD'] as const).filter((key) => !env[key]);
    if (missing.length) throw Object.assign(new Error('variables absentes'), { code: `ECONFIG ${missing.join(' ')}` });
    const connection = await openSocket(env.SMTP_HOST, Number(env.SMTP_PORT));
    const transport = createTransport({
      host: env.SMTP_HOST, greetingTimeout: 15_000, socketTimeout: 15_000,
      getSocket: (_options: unknown, done: (error: null, socket: object) => void) => done(null, { connection, secured: true }),
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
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
    // Le détail reste dans le journal Cloudflare ; la réponse ne donne que le code (ECONFIG, ENOTFOUND, EAUTH...).
    console.error('contact :', error instanceof Error ? error.message : error);
    waitUntil?.(diagnose(env));
    return reply(500, false, String((error as { code?: unknown })?.code ?? 'EUNKNOWN'));
  }
}
