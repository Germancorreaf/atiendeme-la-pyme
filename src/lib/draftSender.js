// src/lib/draftSender.js
// Envía los borradores de la aprobación manual: los aprobados por el dueño
// (api/approve.js) y los que vencieron sin respuesta (cron cada 5 minutos).

import { reportIncident } from './alerts.js';
import { sendTextToWhatsapp } from '../api/whatsapp.js';
import { sendTextToMeta } from '../api/meta-webhook.js';
import { appendChatMessages, loadSession } from './chatSessions.js';
import { withAiDisclosure } from './dominga-prompt.js';
import { claimDraft, listDueDrafts, setDraftStatus } from './drafts.js';
import { isOwnerActive } from './ownerActive.js';

/** Envía `text` por el canal del borrador y lo deja en la conversación. */
export async function deliverDraft(env, draft, text) {
  let history = [];
  try { history = (await loadSession(draft.session_id, env))?.messages || []; } catch { /* sin historial: se antepone el aviso de IA */ }
  // Aunque el dueño edite el texto, el aviso de IA no se puede perder.
  const finalText = withAiDisclosure(text, history, Date.now(), draft.disclosure_line || undefined);
  const ok = draft.channel === 'whatsapp'
    ? await sendTextToWhatsapp(env, draft.account_id, draft.recipient, finalText)
    : await sendTextToMeta(env, { isInstagram: draft.channel === 'instagram', entryId: draft.account_id, recipient: draft.recipient }, finalText);
  if (ok) {
    try {
      await appendChatMessages(env, draft.session_id, [{ role: 'assistant', content: finalText, timestamp: new Date().toISOString() }]);
    } catch (err) {
      console.error('[APROBACION] No se pudo guardar el mensaje enviado:', err.message);
    }
  }
  return ok;
}

// Mismo alcance que usa el webhook para "el dueño respondió a mano".
const ownerScopeOf = (draft) => (draft.channel === 'whatsapp' ? draft.account_id : `${draft.channel}_${draft.account_id}`);

/** Cron: envía los borradores cuyo plazo venció (o los descarta si el dueño ya respondió). */
export async function processDueDrafts(env, now = new Date()) {
  const due = await listDueDrafts(env, now);
  for (const draft of due) {
    try {
      if (await isOwnerActive(env.RATE_LIMIT_KV, ownerScopeOf(draft), draft.recipient)) {
        await claimDraft(env, draft.id, 'discarded');
        continue;
      }
      const claimed = await claimDraft(env, draft.id, 'auto_sent');
      if (!claimed) continue; // el dueño lo resolvió justo antes
      if (!(await deliverDraft(env, claimed, claimed.reply))) {
        await setDraftStatus(env, draft.id, 'failed');
        await reportIncident(env, 'borrador', 'No se pudo entregar una respuesta pendiente al cliente final', { context: `${draft.channel} · cliente ${draft.cliente_id}` });
      }
    } catch (err) {
      await reportIncident(env, 'borrador', err.message, { context: `${draft.channel} · cliente ${draft.cliente_id}` });
      await setDraftStatus(env, draft.id, 'failed').catch(() => {});
    }
  }
  return due.length;
}
