// src/api/approve.js
// Página de aprobación manual: /aprobar/<token> (link firmado que llega por
// correo, ver lib/drafts.js). El dueño del negocio ve el mensaje del cliente y
// la respuesta propuesta, y puede enviarla, editarla o descartarla. No necesita
// entrar al panel /admin.

import { claimDraft, getDraft, setDraftStatus, verifyDraftToken } from '../lib/drafts.js';
import { deliverDraft } from '../lib/draftSender.js';
import { escapeHtml } from '../lib/email-template.js';

const MAX_TEXT = 2000;
const STATUS_LABEL = {
  sent: 'ya se envió con tu aprobación',
  auto_sent: 'ya se envió automáticamente al vencer el plazo',
  discarded: 'se descartó',
  superseded: 'fue reemplazado por una respuesta más nueva (revisa tu correo más reciente)',
  failed: 'no se pudo enviar'
};

const page = (body, status = 200) => new Response(
  `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><link rel="icon" href="/favicon.ico?v=3" sizes="48x48"><link rel="apple-touch-icon" href="/icon-192.png?v=3"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Respuesta por aprobar</title></head>
<body style="font-family:system-ui,sans-serif;background:#121214;color:#EDEDE8;margin:0;padding:24px;"><main style="max-width:560px;margin:0 auto;">${body}</main></body></html>`,
  { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }
);

const box = 'background:#161616;border:1px solid #333;padding:14px;margin:6px 0 20px;white-space:pre-wrap;';

function formHtml(draft, token) {
  const limite = new Intl.DateTimeFormat('es-CL', { timeZone: 'America/Santiago', weekday: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(draft.send_after));
  return `<h1 style="font-size:20px;">Respuesta por aprobar</h1>
<p style="color:#9a9a94;">Si no haces nada, el asistente de IA la envía solo el ${escapeHtml(limite)}.</p>
<div>Mensaje del cliente</div><div style="${box}">${escapeHtml(draft.user_message || '(sin texto)')}</div>
<form method="post" action="/aprobar/${escapeHtml(token)}">
  <label for="t">Respuesta propuesta (puedes editarla)</label>
  <textarea id="t" name="text" rows="9" maxlength="${MAX_TEXT}" style="width:100%;box-sizing:border-box;background:#161616;color:#EDEDE8;border:1px solid #333;padding:12px;font:inherit;margin:6px 0 16px;">${escapeHtml(draft.reply)}</textarea>
  <button name="action" value="send" style="background:#EDEDE8;color:#121214;border:0;padding:12px 20px;font-weight:700;cursor:pointer;">Enviar</button>
  <button name="action" value="discard" style="background:none;color:#EDEDE8;border:1px solid #555;padding:12px 20px;cursor:pointer;margin-left:8px;">Descartar</button>
</form>`;
}

async function load(env, token) {
  const id = await verifyDraftToken(env, token);
  return id ? getDraft(env, id) : null;
}

export async function onRequestGetApprove({ env, token }) {
  const draft = await load(env, token);
  if (!draft) return page('<h1>Link no válido</h1><p>Este link no existe o ya no sirve.</p>', 404);
  if (draft.status !== 'pending') return page(`<h1>Listo</h1><p>Esta respuesta ${STATUS_LABEL[draft.status] || 'ya se resolvió'}.</p>`);
  return page(formHtml(draft, token));
}

export async function onRequestPostApprove({ request, env, token }) {
  const draft = await load(env, token);
  if (!draft) return page('<h1>Link no válido</h1><p>Este link no existe o ya no sirve.</p>', 404);
  if (draft.status !== 'pending') return page(`<h1>Listo</h1><p>Esta respuesta ${STATUS_LABEL[draft.status] || 'ya se resolvió'}.</p>`);

  const form = await request.formData();
  if (form.get('action') === 'discard') {
    await claimDraft(env, draft.id, 'discarded');
    return page('<h1>Descartada</h1><p>No se envió nada. Si quieres responderle, hazlo tú desde la app.</p>');
  }

  const text = String(form.get('text') || '').trim().slice(0, MAX_TEXT);
  if (!text) return page(`<h1>Falta el texto</h1><p>La respuesta no puede ir vacía.</p>${formHtml(draft, token)}`, 400);
  const claimed = await claimDraft(env, draft.id, 'sent', { reply: text, edited: text !== draft.reply });
  if (!claimed) return page('<h1>Listo</h1><p>Esta respuesta ya se resolvió.</p>');
  if (!(await deliverDraft(env, claimed, text))) {
    await setDraftStatus(env, draft.id, 'failed');
    return page('<h1>No se pudo enviar</h1><p>Meta rechazó el envío. Responde tú desde la app.</p>', 502);
  }
  return page('<h1>Enviada ✔</h1><p>La respuesta ya salió.</p>');
}
