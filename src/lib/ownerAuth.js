// src/lib/ownerAuth.js
// Acceso del dueño a su panel, que vive en SU sitio web (panel incrustable,
// ver api/dashboard.js), no en atiendemelapyme.cl.
//
// 1. En la página privada de su sitio (clientes.panel_url) escribe su correo.
//    Si coincide con clientes.email_avisos, le llega un enlace de un solo uso
//    (15 min) que vuelve a esa misma página con el código en el fragmento (#).
// 2. El panel cambia ese código por una sesión (token Bearer de 30 días) que
//    guarda en el localStorage de SU sitio. No se usan cookies: los navegadores
//    bloquean las cookies de otro dominio.
//
// En KV solo se guarda el hash SHA-256 de enlaces y sesiones: quien lea KV no
// puede entrar. Una sesión sirve solo para su cliente, y deja de servir si
// Germán cambia el correo de avisos de ese cliente.

export const LOGIN_LINK_SECONDS = 15 * 60;
export const SESSION_SECONDS = 30 * 24 * 60 * 60;

const EMAIL_RE = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/;
const TOKEN_RE = /^[A-Za-z0-9_-]{40,60}$/;

export const normalizeEmail = (v) => String(v || '').trim().toLowerCase();
export const isEmail = (v) => normalizeEmail(v).length <= 254 && EMAIL_RE.test(normalizeEmail(v));

export function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function sha256(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** El correo es el de avisos de ese cliente (sin distinguir mayúsculas). */
export const emailMatches = (cliente, email) => isEmail(email) && normalizeEmail(cliente?.email_avisos) === normalizeEmail(email);

/** Crea un enlace de un solo uso. Devuelve el código (va en el # de la URL). */
export async function createLoginCode(kv, clienteId, email) {
  const code = randomToken();
  await kv.put(`ownerlink:${await sha256(code)}`, JSON.stringify({ clienteId, email: normalizeEmail(email) }), { expirationTtl: LOGIN_LINK_SECONDS });
  return code;
}

/** Gasta el código y abre una sesión para ese cliente. Devuelve el token o null. */
export async function exchangeLoginCode(kv, clienteId, code) {
  if (!TOKEN_RE.test(code || '')) return null;
  const key = `ownerlink:${await sha256(code)}`;
  const link = await kv.get(key, 'json');
  if (!link || link.clienteId !== clienteId) return null;
  await kv.delete(key);
  const session = randomToken();
  await kv.put(`ownersess:${await sha256(session)}`, JSON.stringify({ clienteId, email: link.email, created: Date.now() }), { expirationTtl: SESSION_SECONDS });
  return session;
}

export function bearer(request) {
  const m = /^Bearer\s+(\S+)$/i.exec(request.headers.get('Authorization') || '');
  return m && TOKEN_RE.test(m[1]) ? m[1] : null;
}

/** La sesión del request es válida para este cliente (y su correo no cambió). */
export async function verifyOwnerSession(kv, request, cliente) {
  const session = bearer(request);
  if (!session || !kv || !cliente) return null;
  const sess = await kv.get(`ownersess:${await sha256(session)}`, 'json');
  if (!sess || sess.clienteId !== cliente.id || !emailMatches(cliente, sess.email)) return null;
  return sess;
}

export async function endOwnerSession(kv, request) {
  const session = bearer(request);
  if (session) await kv.delete(`ownersess:${await sha256(session)}`);
}

/** Origen permitido (CORS) = el del panel_url del cliente, solo https. */
export function panelOrigin(cliente) {
  try {
    const u = new URL(String(cliente?.panel_url || ''));
    return u.protocol === 'https:' ? u.origin : null;
  } catch {
    return null;
  }
}
