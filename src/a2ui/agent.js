// =============================================================================
// A2UI · un turno de conversación con el agente
// =============================================================================
// Ciclo "pedir -> generar -> validar" que propone A2UI:
//   1. se le envía al agente lo que dijo o hizo el usuario
//   2. el agente responde { text, a2ui: [mensajes] }
//   3. la respuesta se valida: que sea JSON, que tenga esa forma y que los
//      mensajes respeten el catálogo
//   4. si algo falla, se le devuelven los errores y se le da otra oportunidad;
//      si vuelve a fallar, se muestra solo el texto
//
// Todas las decisiones sobre respuestas inválidas están aquí, en un solo sitio.
//
// El agente se elige con EXPO_PUBLIC_CHAT_AGENT: "gemini" (por defecto,
// Firebase AI Logic) o "demo" (sin IA, para probar sin gastar la cuota).
// =============================================================================

import { validateMessages } from "./catalog";
import { demoAgent } from "./agents/demo-agent";
import { geminiAgent } from "./agents/gemini-agent";
import { describirAhora } from "./fecha";

export const AGENT =
  process.env.EXPO_PUBLIC_CHAT_AGENT === "demo" ? "demo" : "gemini";

const MAX_ATTEMPTS = 2;

// Cuántos mensajes anteriores se le reenvían al modelo en cada turno: 2 es el
// último intercambio (lo que pidió el usuario y lo que respondió el modelo).
// Sin este tope el historial crece sin límite, y con él los JSON de interfaz
// de cada respuesta. El costo: el modelo solo recuerda el turno anterior.
const HISTORY_LIMIT = 2;

// Cómo se le cuenta al modelo lo que pasó en este turno.
const turnToText = (turn, surfaceId) => {
  const what =
    turn.type === "action"
      ? `ACCION_USUARIO: ${JSON.stringify(turn.action)}`
      : turn.text;
  return `${what}\n\n(${describirAhora()} surfaceId para esta respuesta: "${surfaceId}")`;
};

const formatError = (message) => ({
  code: "VALIDATION_FAILED",
  path: "/",
  message,
});

// Interpreta y valida la respuesta de un agente.
//   reply: el texto que devolvió el modelo, o un objeto { text, a2ui }
//   surfaceId: el id que le toca a la superficie de este turno
// Devuelve { text, errors, surfaces }. Sin errores, `surfaces` ya incluye la
// interfaz nueva; con errores, es el mismo estado que entró.
const checkReply = (reply, surfaces, surfaceId) => {
  let parsed = reply;
  if (typeof reply === "string") {
    try {
      parsed = JSON.parse(reply);
    } catch (err) {
      return {
        text: "",
        errors: [formatError("La respuesta no es JSON válido")],
        surfaces,
      };
    }
  }
  if (typeof parsed?.text !== "string" || !Array.isArray(parsed?.a2ui)) {
    return {
      text: typeof parsed?.text === "string" ? parsed.text : "",
      errors: [
        formatError(
          'La respuesta debe ser {"text": string, "a2ui": [mensajes]}',
        ),
      ],
      surfaces,
    };
  }
  // El chat solo dibuja la superficie del id que asignó a este turno. Si el
  // modelo crea otra (por ejemplo, copiando "s1" del ejemplo del prompt), se
  // le avisa para que lo corrija en vez de perder la interfaz.
  const idErrors = [];
  parsed.a2ui.forEach((message, index) => {
    const id = message?.createSurface?.surfaceId;
    if (message?.createSurface && id !== surfaceId) {
      idErrors.push({
        code: "VALIDATION_FAILED",
        surfaceId: id,
        path: `/${index}/createSurface/surfaceId`,
        message: `surfaceId debe ser "${surfaceId}"`,
      });
    }
  });
  if (idErrors.length > 0)
    return { text: parsed.text, errors: idErrors, surfaces };

  return { text: parsed.text, ...validateMessages(parsed.a2ui, surfaces) };
};

// turn:      { type: "text", text } | { type: "action", action }
// history:   mensajes anteriores [{ role: "user" | "model", text }]
// blocks, notes: los datos de la app sobre los que responde el agente
// surfaces:  superficies ya creadas
// Devuelve { text, surfaces, history }: el texto de la burbuja, las superficies
// resultantes y el historial actualizado.
export const runAgentTurn = async ({
  turn,
  history,
  blocks,
  notes,
  surfaces,
  surfaceId,
}) => {
  if (AGENT === "demo") {
    const reply = await demoAgent({ turn, blocks, notes, surfaceId });
    const checked = checkReply(reply, surfaces, surfaceId);
    if (checked.errors.length > 0)
      console.warn("[a2ui] demo inválido:", checked.errors);
    return { text: checked.text, surfaces: checked.surfaces, history };
  }

  const userEntry = { role: "user", text: turnToText(turn, surfaceId) };
  // Lo que se le envía al modelo en este turno. Si hay que reintentar, aquí
  // se van sumando la respuesta fallida y la petición de corrección.
  let sent = [...history.slice(-HISTORY_LIMIT), userEntry];
  // Lo que se guarda para el siguiente turno: solo lo que pidió el usuario y
  // la respuesta final, sin los intentos fallidos.
  const remember = (raw) =>
    [...history, userEntry, { role: "model", text: raw }].slice(-HISTORY_LIMIT);

  for (let attempt = 1; ; attempt++) {
    const raw = await geminiAgent({ history: sent, blocks, notes });

    const checked = checkReply(raw, surfaces, surfaceId);
    if (checked.errors.length === 0) {
      return {
        text: checked.text,
        surfaces: checked.surfaces,
        history: remember(raw),
      };
    }
    console.warn(
      `[a2ui] respuesta inválida (intento ${attempt}):`,
      checked.errors,
    );

    if (attempt === MAX_ATTEMPTS) {
      // Sin interfaz válida: se conserva al menos el texto, si lo hubo.
      if (!checked.text)
        throw new Error("El agente no devolvió una respuesta válida.");
      return { text: checked.text, surfaces, history: remember(raw) };
    }
    // Los errores vuelven al modelo en el formato del protocolo.
    sent = [
      ...sent,
      { role: "model", text: raw },
      {
        role: "user",
        text: `Tu respuesta anterior no es válida. Corrígela y responde de nuevo con el mismo formato y el mismo surfaceId.\nErrores: ${JSON.stringify(checked.errors.slice(0, 8))}`,
      },
    ];
  }
};
