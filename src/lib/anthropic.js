// src/lib/anthropic.js
// Wrapper for Anthropic Claude API calls

import { ApiError, fetchWithTimeout } from './errors.js';

const ANTHROPIC_API_BASE = 'https://api.anthropic.com/v1';
// Claude Haiku 5.5: el modelo más económico ($0,10 / $0,50 por millón de
// tokens de entrada / salida). Alcanza para conversar, responder y agendar.
// Piensa antes de responder (adaptive thinking por defecto): el esfuerzo
// `low` lo mantiene corto, y ese pensamiento cuenta dentro de max_tokens.
const DEFAULT_MODEL = 'claude-haiku-5-5';
const DEFAULT_EFFORT = 'low';
const DEFAULT_TIMEOUT = 30000;

// Un reintento cuando la API responde que está sobrecargada (529) o con un
// error suyo pasajero (5xx). Un timeout no se reintenta: la persona ya esperó.
const RETRY_STATUSES = new Set([500, 502, 503, 504, 529]);
export const retryPolicy = { attempts: 2, delayMs: 600 };
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function systemBlocks(systemPrompt) {
  if (typeof systemPrompt !== 'string') return systemPrompt;
  return [{ type: 'text', text: systemPrompt, cache_control: { type: 'ephemeral' } }];
}

async function requestClaude(messages, systemPrompt, context, options = {}, tools = null) {
  const {
    model = DEFAULT_MODEL,
    effort = DEFAULT_EFFORT,
    maxTokens = 2048,
    timeout = DEFAULT_TIMEOUT,
    apiKeyVar = 'ANTHROPIC_API_KEY'
  } = options;

  const apiKey = context.env[apiKeyVar];

  if (!apiKey) {
    throw new ApiError(`Missing ${apiKeyVar} environment variable`, 500);
  }

  // Prompt caching: el prompt de sistema (~2.300 tokens, igual para todas las
  // conversaciones de un mismo bot durante el día) se guarda en caché con su
  // propio punto de corte, y el `cache_control` de arriba deja en caché la
  // conversación hasta el último mensaje para el siguiente turno. Lo leído de
  // caché cuesta ~10% del precio de entrada y responde más rápido. Haiku 5.5
  // cachea desde 512 tokens; bajo eso no falla, solo no se guarda.
  const payload = {
    model,
    max_tokens: maxTokens,
    cache_control: { type: 'ephemeral' },
    system: systemBlocks(systemPrompt),
    messages,
    output_config: { effort },
    ...(tools ? { tools } : {})
  };

  try {
    let response;
    for (let attempt = 1; ; attempt++) {
      response = await fetchWithTimeout(
        `${ANTHROPIC_API_BASE}/messages`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01'
          },
          body: JSON.stringify(payload)
        },
        timeout
      );
      if (response.ok || !RETRY_STATUSES.has(response.status) || attempt >= retryPolicy.attempts) break;
      console.warn(`Anthropic respondió ${response.status}; reintento ${attempt + 1}/${retryPolicy.attempts}`);
      await response.body?.cancel?.();
      await pause(retryPolicy.delayMs);
    }

    const data = await response.json();

    if (!response.ok) {
      const errorMsg = data.error?.message || 'Anthropic API error';
      const status = data.error?.type === 'rate_limit_error' ? 429 : response.status;

      throw new ApiError(errorMsg, status, {
        anthropicError: data.error
      });
    }
    // Tokens reales de cada llamada (Cloudflare → Logs, buscar CLAUDE_USAGE): con
    // esto se mide el costo en vez de estimarlo.
    if (data.usage) {
      const u = data.usage;
      console.log(`CLAUDE_USAGE model=${model} in=${u.input_tokens ?? 0} out=${u.output_tokens ?? 0} cache_read=${u.cache_read_input_tokens ?? 0} cache_write=${u.cache_creation_input_tokens ?? 0} tools=${tools ? 1 : 0}`);
    }
    return data;
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }

    throw new ApiError(
      `Anthropic API call failed: ${err.message}`,
      500,
      { originalError: err.message }
    );
  }
}

function textOf(data) {
  // Claude puede responder en más de un bloque de texto: van todos.
  const text = (data.content || []).filter((block) => block.type === 'text').map((block) => block.text).join('\n\n').trim();
  if (!text) {
    // stop_reason "refusal" (filtros de seguridad del modelo, con
    // stop_details.category) o "max_tokens" (el pensamiento usó el tope).
    throw new ApiError(`No text content in Anthropic response (stop_reason: ${data.stop_reason})`, 500, {
      stopReason: data.stop_reason,
      stopDetails: data.stop_details
    });
  }
  return text;
}

export async function callClaude(messages, systemPrompt, context, options = {}) {
  return textOf(await requestClaude(messages, systemPrompt, context, options));
}

/**
 * Como callClaude, pero Claude puede usar herramientas (consultar la agenda,
 * agendar). Se ejecutan con `runTool(name, input)` y su resultado vuelve a
 * Claude hasta que responde con texto. El contenido del asistente se devuelve
 * tal cual en cada vuelta (incluidos los bloques de pensamiento, como pide la
 * API). Un error de la herramienta se le informa a Claude como is_error.
 *
 * `mustCheck` ({ test(text), reminder }): si la respuesta final pasa `test` y
 * Claude no usó ninguna herramienta en este turno (p. ej. ofrece horas sin
 * mirar la agenda), se le devuelve una vez con `reminder` en vez de enviarla.
 */
export async function callClaudeWithTools(messages, systemPrompt, context, { tools, runTool, maxSteps = 5, mustCheck = null, ...options } = {}) {
  const convo = [...messages];
  let usedTool = false;
  let reminded = false;
  for (let step = 0; step < maxSteps; step++) {
    const data = await requestClaude(convo, systemPrompt, context, options, tools);
    if (data.stop_reason !== 'tool_use') {
      const text = textOf(data);
      if (!mustCheck || usedTool || reminded || !mustCheck.test(text)) return text;
      reminded = true;
      convo.push({ role: 'assistant', content: data.content }, { role: 'user', content: mustCheck.reminder });
      continue;
    }
    usedTool = true;

    convo.push({ role: 'assistant', content: data.content });
    const results = [];
    for (const block of data.content.filter((b) => b.type === 'tool_use')) {
      try {
        results.push({ type: 'tool_result', tool_use_id: block.id, content: JSON.stringify(await runTool(block.name, block.input)) });
      } catch (err) {
        results.push({ type: 'tool_result', tool_use_id: block.id, content: err.message, is_error: true });
      }
    }
    convo.push({ role: 'user', content: results });
  }
  throw new ApiError(`Claude no terminó después de ${maxSteps} pasos con herramientas`, 500);
}
