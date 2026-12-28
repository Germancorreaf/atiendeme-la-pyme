// src/lib/email.js
// Correos con el estilo brutalista oscuro del sitio (ver
// src/lib/email-template.js para el shell compartido: logo, paleta y CSS).

import { renderEmailShell, escapeHtml, COLORS } from './email-template.js';

const RESEND_API = 'https://api.resend.com/emails';
const DEFAULT_FROM_EMAIL = 'contacto@atiendemelapyme.cl';

/**
 * Único punto de envío a Resend para todos los correos de la app.
 * @returns {Promise<{success: true, emailId: string} | {success: false, error: any}>}
 */
export async function sendViaResend({ to, subject, html, replyTo }, env, logTag = '[EMAIL]') {
  try {
    const response = await fetch(RESEND_API, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: env.RESEND_FROM_EMAIL || DEFAULT_FROM_EMAIL,
        to,
        subject,
        html,
        ...(replyTo ? { reply_to: replyTo } : {})
      })
    });

    const data = await response.json();
    if (!response.ok) {
      console.error(`${logTag} Resend error:`, data);
      return { success: false, error: data };
    }
    return { success: true, emailId: data.id };
  } catch (err) {
    console.error(`${logTag} Error:`, err.message);
    return { success: false, error: err.message };
  }
}

// El link de la cita es la videollamada de Meet cuando se pudo crear; si no,
// el evento en Google Calendar. El texto del botón tiene que decir la verdad.
function joinButtonLabel(link) {
  return /^https:\/\/meet\.google\.com\//.test(link || '') ? 'Unirse a Google Meet →' : 'Ver cita en Google Calendar →';
}

export function formatDateSpanish(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const days = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const months = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  return `${days[date.getDay()]} ${day} de ${months[date.getMonth()]} de ${year}`;
}

export async function sendConfirmationEmail(options, env) {
  const { clientName, clientEmail, date, time, calendarLink } = options;

  if (!env.RESEND_API_KEY) {
    console.error('[EMAIL] RESEND_API_KEY not configured!');
    return null;
  }

  const dateFormatted = formatDateSpanish(date);
  const safeLink = escapeHtml(calendarLink);

  const bodyHtml = `
    <div class="greeting">
      Hola, <strong>${escapeHtml(clientName)}</strong>:<br>
      ¿Cómo estás? Por aquí <strong>Dominga</strong>.
    </div>

    <p style="color: ${COLORS.textMuted}; line-height: 1.8;">
      Te escribo para confirmarte que tu cita quedó agendada correctamente en nuestro calendario.
    </p>

    <div class="title">// DETALLES DE LA REUNIÓN</div>

    <div class="details">
      <div class="detail-header">📆 CUÁNDO Y DÓNDE</div>
      <div class="detail-row">
        <div class="detail-label">FECHA_Y_HORA</div>
        <div class="detail-value">${dateFormatted} a las ${time}</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">DURACIÓN</div>
        <div class="detail-value">20 minutos por videollamada</div>
      </div>
    </div>

    <div class="button-center">
      <a href="${safeLink}" class="button">${joinButtonLabel(calendarLink)}</a>
    </div>

    <div class="fallback">
      Si el botón no funciona, copia este enlace:<br>
      <a href="${safeLink}">${safeLink}</a>
    </div>

    <div class="note">
      <strong>Nota:</strong> También recibirás una invitación directa en tu calendario. Si necesitas cambiar la hora, responde este correo.
    </div>

    <div class="section">
      <div class="title">// QUÉ HAREMOS EN LA REUNIÓN</div>
      <p>
        Vemos qué te preguntan más tus clientes, tus horarios y cómo agendas hoy, y te mostramos cómo respondería tu asistente con la información de tu negocio.
      </p>
      <p>
        Al final te decimos qué plan te sirve y cómo empezar, sin compromiso.
      </p>
    </div>

    <div class="section">
      <div class="title">// ANTES DE LA REUNIÓN</div>
      <ul>
        <li>Revisa la invitación en tu calendario</li>
        <li>Asegúrate de tener buena conexión a internet</li>
        <li>Si surge algo, avísame y reagendamos</li>
      </ul>
    </div>

    <p style="color: ${COLORS.textMuted}; margin-top: 36px; padding-top: 18px; border-top: 1px solid ${COLORS.border};">
      ¡Nos vemos pronto! Que tengas un excelente día. 😊<br><br>
      <strong style="color:${COLORS.text};">Dominga</strong><br>
      <span class="signature">Asistente de IA de Atiéndeme la Pyme</span>
    </p>
`;

  const htmlContent = renderEmailShell({
    tag: '[CITA CONFIRMADA ✓]',
    bodyHtml,
    footerNote: 'Recibiste este correo porque agendaste una reunión con nosotros.'
  });

  return sendViaResend(
    { to: clientEmail, subject: `Cita confirmada - ${dateFormatted}`, html: htmlContent },
    env
  );
}

/**
 * Aviso a Germán cuando alguien agenda la llamada de 20 minutos desde el chat
 * de la web: Google Calendar solo deja el evento, sin el contexto. Va al
 * mismo buzón de los escalamientos (DRAFT_NOTIFICATION_EMAIL) con los datos
 * de la cita y la conversación que llevó a agendar. Responder el correo le
 * escribe directo a la persona.
 */
export async function sendDemoBookedNotification(options, env) {
  const { clientName, clientEmail, date, time, calendarLink, conversation = [], sessionId } = options;

  const notifyTo = env.DRAFT_NOTIFICATION_EMAIL;
  if (!env.RESEND_API_KEY || !notifyTo) {
    console.error('[DEMO] Falta RESEND_API_KEY o DRAFT_NOTIFICATION_EMAIL, no se avisó la cita');
    return { success: false, error: 'RESEND_API_KEY o DRAFT_NOTIFICATION_EMAIL no configurado' };
  }

  const dateFormatted = formatDateSpanish(date);
  const safeLink = escapeHtml(calendarLink || '');
  const lines = conversation
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .filter((m) => !/"action"\s*:\s*"schedule"/.test(m.content))
    .slice(-30);

  const conversationHtml = lines.length
    ? lines.map((m) => `
      <div class="${m.role === 'user' ? 'quote' : 'highlight'}" style="margin-bottom:10px;">
        <strong>${m.role === 'user' ? escapeHtml(clientName) : 'Dominga'}:</strong> ${escapeHtml(m.content).replace(/\n/g, '<br>')}
      </div>`).join('')
    : `<p style="color:${COLORS.textMuted};">No encontré la conversación guardada de esta cita.</p>`;

  const bodyHtml = `
    <div class="greeting">
      📅 <strong>${escapeHtml(clientName)} agendó la llamada de 20 minutos</strong>
    </div>

    <div class="details">
      <div class="detail-row">
        <div class="detail-label">CUÁNDO</div>
        <div class="detail-value">${dateFormatted} a las ${escapeHtml(time)}</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">CORREO</div>
        <div class="detail-value"><a href="mailto:${escapeHtml(clientEmail)}">${escapeHtml(clientEmail)}</a></div>
      </div>
    </div>

    ${calendarLink ? `<div class="button-center"><a href="${safeLink}" class="button">${joinButtonLabel(calendarLink)}</a></div>` : ''}

    <div class="quote-title">Lo que conversó con Dominga</div>
    ${conversationHtml}

    <p style="color:${COLORS.textMuted};margin-top:24px;">Si respondes este correo, le llega a ${escapeHtml(clientName)}.</p>
`;

  const html = renderEmailShell({
    tag: '[LLAMADA AGENDADA]',
    bodyHtml,
    footerNote: sessionId ? `session_id: ${escapeHtml(sessionId)}` : ''
  });

  return sendViaResend(
    { to: notifyTo, subject: `Llamada agendada: ${clientName}, ${dateFormatted} ${time}`, html, replyTo: clientEmail },
    env,
    '[DEMO]'
  );
}

const ESCALATION_REASON_LABELS = {
  user_requested_human: 'El visitante pidió hablar con una persona',
  bot_could_not_resolve: 'Dominga no pudo resolver la consulta',
  wants_to_schedule: 'Quiere agendar: Dominga le prometió confirmar por correo',
  wants_to_buy: 'Quiere comprar: hay que contactarlo para cerrar el pedido'
};

/**
 * Notifica al dueño cuando el chat web necesita intervención humana real
 * (ver src/lib/escalation.js). Reusa el mismo buzón que ya recibe los
 * borradores de correo entrante (DRAFT_NOTIFICATION_EMAIL) para no requerir
 * un secret nuevo.
 */
export async function sendEscalationNotification(options, env) {
  const { sessionId, reason, userMessage, botReply, leadContact, channel = 'Chat web' } = options;

  const notifyTo = env.DRAFT_NOTIFICATION_EMAIL;
  if (!env.RESEND_API_KEY || !notifyTo) {
    console.error('[ESCALATION] Falta RESEND_API_KEY o DRAFT_NOTIFICATION_EMAIL, no se pudo notificar');
    return { success: false, error: 'RESEND_API_KEY o DRAFT_NOTIFICATION_EMAIL no configurado' };
  }

  const reasonLabel = ESCALATION_REASON_LABELS[reason] || 'El chat necesita revisión';

  const bodyHtml = `
    <div class="greeting">
      🙋 <strong>${escapeHtml(channel)}: la conversación necesita una persona</strong>
    </div>
    <p style="color:${COLORS.textMuted};margin:0 0 24px;">${escapeHtml(reasonLabel)}${leadContact ? ` — contacto dejado: <strong style="color:${COLORS.text};">${escapeHtml(leadContact)}</strong>` : ''}</p>

    <div class="quote-title">Último mensaje del visitante</div>
    <div class="quote">${escapeHtml(userMessage || '(sin texto)')}</div>

    <div class="highlight-title">✍️ Respuesta de Dominga</div>
    <div class="highlight">${escapeHtml(botReply || '(sin respuesta)')}</div>

    <div class="button-center">
      <a href="https://atiendemelapyme.cl/admin#conversaciones" class="button">Ver conversación completa →</a>
    </div>
`;

  const html = renderEmailShell({
    tag: '[CHAT ESCALADO A HUMANO]',
    bodyHtml,
    footerNote: sessionId ? `session_id: ${escapeHtml(sessionId)}` : ''
  });

  return sendViaResend({ to: notifyTo, subject: `[${channel}] ${reasonLabel}`, html }, env, '[ESCALATION]');
}

// Lo mismo, dicho para el dueño del negocio (no menciona a Dominga ni al panel de Atiéndeme).
const OWNER_REASON_LABELS = {
  user_requested_human: 'Pidió hablar con una persona',
  bot_could_not_resolve: 'El asistente no pudo resolver su consulta',
  wants_to_schedule: 'Quiere agendar y espera que alguien le confirme',
  wants_to_buy: 'Quiere comprar y espera que lo contacten para cerrar el pedido'
};

/**
 * Aviso al dueño del negocio cuando una conversación de SU bot necesita una
 * persona (clientes.email_avisos). Lleva el contacto para que responda él y el
 * link a su panel de solo lectura.
 */
export async function sendOwnerEscalationEmail({ to, businessName, channel, reason, userMessage, botReply, contact, panelUrl }, env) {
  if (!env.RESEND_API_KEY || !to) return { success: false, error: 'RESEND_API_KEY o destinatario no configurado' };
  const reasonLabel = OWNER_REASON_LABELS[reason] || reason || 'La conversación necesita una persona';
  const bodyHtml = `
    <div class="greeting">
      🙋 <strong>${escapeHtml(businessName)} · ${escapeHtml(channel)}: un cliente necesita que le respondas tú</strong>
    </div>
    <p style="color:${COLORS.textMuted};margin:0 0 24px;">${escapeHtml(reasonLabel)}.${contact ? ` Contacto: <strong style="color:${COLORS.text};">${escapeHtml(contact)}</strong>` : ''}</p>

    <div class="quote-title">Último mensaje del cliente</div>
    <div class="quote">${escapeHtml(userMessage || '(sin texto)')}</div>

    <div class="highlight-title">Lo que respondió tu asistente de IA</div>
    <div class="highlight">${escapeHtml(botReply || '(sin respuesta)')}</div>

    <p style="color:${COLORS.textMuted};">Escríbele por ${escapeHtml(channel)} desde tu cuenta de siempre.</p>
    ${panelUrl ? `<div class="button-center"><a href="${escapeHtml(panelUrl)}" class="button">Ver la conversación en tu panel →</a></div>` : ''}
`;
  const html = renderEmailShell({ tag: '[UN CLIENTE TE NECESITA]', bodyHtml });
  return sendViaResend({ to, subject: `[${businessName}] ${reasonLabel} (${channel})`, html }, env, '[AVISO DUENO]');
}

/** Enlace de un solo uso para que el dueño entre a su panel (/cliente). */
export async function sendOwnerLoginEmail({ to, businessName, link, minutes }, env) {
  if (!env.RESEND_API_KEY || !to) return { success: false, error: 'RESEND_API_KEY o destinatario no configurado' };
  const bodyHtml = `
    <div class="greeting">🔑 <strong>Entra al panel de ${escapeHtml(businessName)}</strong></div>
    <p style="color:${COLORS.textMuted};margin:0 0 24px;">Pediste entrar a tu panel de Atiéndeme la Pyme. El enlace sirve una sola vez y vence en ${minutes} minutos.</p>
    <div class="button-center"><a href="${escapeHtml(link)}" class="button">Entrar a mi panel →</a></div>
    <p style="color:${COLORS.textMuted};">Si no fuiste tú, ignora este correo: nadie puede entrar sin abrir este enlace.</p>
`;
  const html = renderEmailShell({ tag: '[TU PANEL]', bodyHtml });
  return sendViaResend({ to, subject: `Tu enlace para entrar al panel de ${businessName}`, html }, env, '[LOGIN DUENO]');
}

export async function sendReminderEmail(options, env) {
  const { clientName, clientEmail, date, time, calendarLink } = options;

  if (!env.RESEND_API_KEY) return null;

  const dateFormatted = formatDateSpanish(date);

  const bodyHtml = `
    <div class="greeting">⏰ Hola, <strong>${escapeHtml(clientName)}</strong>:</div>

    <p style="color:${COLORS.textMuted};">Te escribo para recordarte que tu reunión es <strong style="color:${COLORS.text};">mañana</strong>.</p>

    <div class="details">
      <div class="detail-header">📆 CUÁNDO</div>
      <div class="detail-row">
        <div class="detail-label">FECHA_Y_HORA</div>
        <div class="detail-value">${dateFormatted} a las ${time}</div>
      </div>
    </div>

    ${calendarLink ? `<div class="button-center"><a href="${escapeHtml(calendarLink)}" class="button">${joinButtonLabel(calendarLink)}</a></div>` : ''}

    <p style="color:${COLORS.textMuted};">Si necesitas cambiar la hora, responde este correo.</p>
    <p style="color:${COLORS.textMuted};">¡Nos vemos! 😊</p>
`;

  const htmlContent = renderEmailShell({
    tag: '[RECORDATORIO DE CITA]',
    bodyHtml
  });

  return sendViaResend(
    { to: clientEmail, subject: 'Recordatorio: Tu reunión es mañana', html: htmlContent },
    env,
    '[REMINDER]'
  );
}

/**
 * Aviso de aprobación manual: la respuesta que el bot propone, con el link
 * firmado para enviarla, editarla o descartarla antes de `deadline`.
 */
export async function sendDraftApprovalEmail({ to, channel, businessName, userMessage, reply, deadline, link }, env) {
  if (!env.RESEND_API_KEY || !to) return { success: false, error: 'RESEND_API_KEY o destinatario no configurado' };
  const limite = new Intl.DateTimeFormat('es-CL', { timeZone: 'America/Santiago', weekday: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(deadline));
  const bodyHtml = `
    <div class="greeting">
      ✋ <strong>${escapeHtml(businessName)} · ${escapeHtml(channel)}: revisa esta respuesta</strong>
    </div>
    <p style="color:${COLORS.textMuted};margin:0 0 24px;">Si no haces nada, el asistente de IA la envía solo el <strong style="color:${COLORS.text};">${escapeHtml(limite)}</strong>.</p>

    <div class="quote-title">Mensaje del cliente</div>
    <div class="quote">${escapeHtml(userMessage || '(sin texto)')}</div>

    <div class="highlight-title">✍️ Respuesta propuesta</div>
    <div class="highlight">${escapeHtml(reply || '')}</div>

    <div class="button-center">
      <a href="${escapeHtml(link)}" class="button">Enviar, editar o descartar →</a>
    </div>
`;
  const html = renderEmailShell({ tag: '[RESPUESTA POR APROBAR]', bodyHtml });
  return sendViaResend({ to, subject: `[${businessName}] Respuesta por aprobar (${channel})`, html }, env, '[APROBACION]');
}

/**
 * Recordatorio del día antes a quien reservó hora con el asistente de un
 * cliente y dejó su correo (ver lib/clientReminders.js). Si el negocio tiene
 * correo de avisos, la respuesta le llega a él.
 */
export async function sendClientReminderEmail({ to, personName, businessName, date, time, motivo, replyTo }, env) {
  if (!env.RESEND_API_KEY || !to) return { success: false, error: 'RESEND_API_KEY o destinatario no configurado' };
  const cambio = replyTo
    ? 'Si necesitas cambiar o anular la hora, responde este correo.'
    : 'Si necesitas cambiar o anular la hora, escríbenos por el mismo chat donde la reservaste.';
  const bodyHtml = `
    <div class="greeting">⏰ Hola, <strong>${escapeHtml(personName || '')}</strong>:</div>
    <p style="color:${COLORS.textMuted};">Te recordamos tu hora en <strong style="color:${COLORS.text};">${escapeHtml(businessName)}</strong>, que es <strong style="color:${COLORS.text};">mañana</strong>.</p>

    <div class="details">
      <div class="detail-header">📆 CUÁNDO</div>
      <div class="detail-row">
        <div class="detail-label">Fecha y hora</div>
        <div class="detail-value">${formatDateSpanish(date)} a las ${escapeHtml(time)}</div>
      </div>
      ${motivo ? `<div class="detail-row">
        <div class="detail-label">Motivo</div>
        <div class="detail-value">${escapeHtml(motivo)}</div>
      </div>` : ''}
    </div>

    <p style="color:${COLORS.textMuted};">${cambio}</p>
    <p style="color:${COLORS.textMuted};font-size:13px;">Te escribe el asistente de IA de ${escapeHtml(businessName)} porque dejaste este correo al reservar.</p>
`;
  const html = renderEmailShell({ tag: '[RECORDATORIO DE TU HORA]', bodyHtml });
  return sendViaResend(
    { to, subject: `Recordatorio: tu hora en ${businessName} es mañana a las ${time}`, html, ...(replyTo && { replyTo }) },
    env,
    '[RECORDATORIO CLIENTE]'
  );
}
