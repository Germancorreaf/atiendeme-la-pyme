// src/lib/clientInvite.js
// Link que Germán le manda a un cliente para que él mismo conecte su
// Instagram o su Página de Facebook (atiendemelapyme.cl/conectar/<token>),
// sin pasarle su clave a nadie. El token es el id del cliente firmado con
// ADMIN_SESSION_SECRET: no se puede inventar ni cambiar de cliente. Deja de
// servir si se borra el cliente (o si se rota el secret).

import { computeHmacSha256Hex } from './metaSignature.js';
import { timingSafeEqual } from './timingSafe.js';
import { getCliente } from './clients.js';

export const INVITE_COOKIE_NAME = 'atp_invite';
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function signature(env, clienteId) {
  return (await computeHmacSha256Hex(env.ADMIN_SESSION_SECRET, `invite:${clienteId}`)).slice(0, 32);
}

export async function inviteToken(env, clienteId) {
  return `${clienteId}.${await signature(env, clienteId)}`;
}

/** @returns {Promise<{ token: string, cliente: object } | null>} */
export async function verifyInvite(env, token) {
  if (!env.ADMIN_SESSION_SECRET || typeof token !== 'string') return null;
  const [id, sig] = token.split('.');
  if (!UUID_RE.test(id || '') || !sig) return null;
  if (!timingSafeEqual(sig, await signature(env, id))) return null;
  const cliente = await getCliente(env, id);
  return cliente ? { token, cliente } : null;
}

// Link del panel de solo lectura del cliente (/panel/<token>). Es otro alcance
// de firma ("panel:") a propósito: quien tiene el link de onboarding no ve las
// conversaciones de los clientes del negocio, y viceversa.
async function panelSignature(env, clienteId) {
  return (await computeHmacSha256Hex(env.ADMIN_SESSION_SECRET, `panel:${clienteId}`)).slice(0, 32);
}

export async function panelToken(env, clienteId) {
  return `${clienteId}.${await panelSignature(env, clienteId)}`;
}

/** @returns {Promise<{ token: string, cliente: object } | null>} */
export async function verifyPanel(env, token) {
  if (!env.ADMIN_SESSION_SECRET || typeof token !== 'string') return null;
  const [id, sig] = token.split('.');
  if (!UUID_RE.test(id || '') || !sig) return null;
  if (!timingSafeEqual(sig, await panelSignature(env, id))) return null;
  const cliente = await getCliente(env, id);
  return cliente ? { token, cliente } : null;
}

// Panel del dueño incrustado en SU sitio (<script src="/dashboard/<token>.js">).
// El token queda a la vista en el HTML de esa página, así que por sí solo no
// muestra nada: solo identifica al cliente. Para ver datos hace falta además
// una sesión que se abre con el enlace que llega al correo del dueño
// (lib/ownerAuth.js).
async function dashboardSignature(env, clienteId) {
  return (await computeHmacSha256Hex(env.ADMIN_SESSION_SECRET, `dashboard:${clienteId}`)).slice(0, 32);
}

export async function dashboardToken(env, clienteId) {
  return `${clienteId}.${await dashboardSignature(env, clienteId)}`;
}

/** @returns {Promise<{ token: string, cliente: object } | null>} */
export async function verifyDashboard(env, token) {
  if (!env.ADMIN_SESSION_SECRET || typeof token !== 'string') return null;
  const [id, sig] = token.split('.');
  if (!UUID_RE.test(id || '') || !sig) return null;
  if (!timingSafeEqual(sig, await dashboardSignature(env, id))) return null;
  const cliente = await getCliente(env, id);
  return cliente ? { token, cliente } : null;
}

// Chat web del cliente (<script src="/widget/<token>.js">). El token queda a la
// vista en el HTML del sitio del cliente, así que tiene su propio alcance
// ("widget:"): solo sirve para hablar con su bot, no abre su panel ni su
// onboarding.
async function widgetSignature(env, clienteId) {
  return (await computeHmacSha256Hex(env.ADMIN_SESSION_SECRET, `widget:${clienteId}`)).slice(0, 32);
}

export async function widgetToken(env, clienteId) {
  return `${clienteId}.${await widgetSignature(env, clienteId)}`;
}

/** @returns {Promise<{ token: string, cliente: object } | null>} */
export async function verifyWidget(env, token) {
  if (!env.ADMIN_SESSION_SECRET || typeof token !== 'string') return null;
  const [id, sig] = token.split('.');
  if (!UUID_RE.test(id || '') || !sig) return null;
  if (!timingSafeEqual(sig, await widgetSignature(env, id))) return null;
  const cliente = await getCliente(env, id);
  return cliente ? { token, cliente } : null;
}
