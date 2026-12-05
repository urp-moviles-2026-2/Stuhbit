// =============================================================================
// A2UI · estado del chat
// =============================================================================
// Hook con todo el estado de la conversación: los datos que necesita el
// agente (bloques de Redux y apuntes de Supabase), los mensajes, las
// superficies y el historial. La pantalla solo dibuja lo que este hook
// devuelve y le avisa lo que hace el usuario.
// =============================================================================

import { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { selectAllBlocks } from "../store/scheduleSlice";
import { fetchMisApuntes } from "../services/notesApi";
import { AGENT, runAgentTurn } from "./agent";

const now = () =>
  new Date().toLocaleTimeString("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
  });

const WELCOME =
  AGENT === "gemini"
    ? "¡Hola! Soy tu asistente de estudio Stuhbit. Pregúntame qué puedes hacer en la app, qué tienes pendiente o cómo vas."
    : '¡Hola! Soy el asistente de Stuhbit (modo demostración, sin IA). Prueba con "¿Qué tengo pendiente?" o "¿Cómo voy?".';

export function useChatAgent() {
  // Los bloques ya están en Redux (los usa el Cronograma).
  const blocks = useSelector(selectAllBlocks);
  // Los apuntes viven en Supabase: se cargan al abrir el chat. Si fallan, el
  // chat sigue funcionando, solo que sin apuntes.
  const [notes, setNotes] = useState([]);
  const [notesLoading, setNotesLoading] = useState(true);

  // Cada mensaje: { id, sender, text, timestamp, surfaceId?, esError? }. Si
  // tiene surfaceId, debajo del texto se dibuja la interfaz que envió el agente.
  const [messages, setMessages] = useState([
    { id: "bienvenida", text: WELCOME, sender: "ai", timestamp: now() },
  ]);
  // Superficies A2UI creadas por el agente: { [surfaceId]: {...} }
  const [surfaces, setSurfaces] = useState({});
  const [isThinking, setIsThinking] = useState(false);
  // Historial de la conversación para el modelo (no se dibuja).
  const historyRef = useRef([]);
  // Contador para los ids de superficie (no se calcula con cuántas hay: si el
  // agente elimina una, el id se repetiría).
  const surfaceCount = useRef(0);

  useEffect(() => {
    let cancelado = false;
    fetchMisApuntes()
      .then((data) => !cancelado && setNotes(data))
      .catch((err) =>
        console.warn("Chat: no se pudieron cargar los apuntes:", err?.message),
      )
      .finally(() => !cancelado && setNotesLoading(false));
    return () => {
      cancelado = true;
    };
  }, []);

  // Mientras se cargan los apuntes o el agente responde no se aceptan turnos.
  const canSend = !notesLoading && !isThinking;

  const addMessage = (message) => {
    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-${prev.length}`, timestamp: now(), ...message },
    ]);
  };

  // Un turno completo: muestra lo que hizo el usuario, consulta al agente y
  // guarda su respuesta (texto + interfaz).
  const sendTurn = async (turn, userText) => {
    if (!canSend) return;
    addMessage({ sender: "user", text: userText });
    setIsThinking(true);

    surfaceCount.current += 1;
    const surfaceId = `s${surfaceCount.current}`;

    try {
      const reply = await runAgentTurn({
        turn,
        history: historyRef.current,
        blocks,
        notes,
        // Como no se aceptan turnos simultáneos, `surfaces` no cambia
        // mientras se espera la respuesta.
        surfaces,
        surfaceId,
      });
      historyRef.current = reply.history;
      setSurfaces(reply.surfaces);
      addMessage({
        sender: "ai",
        text: reply.text,
        surfaceId: reply.surfaces[surfaceId] ? surfaceId : undefined,
      });
    } catch (err) {
      console.error("Error del agente:", err?.code, err?.message);
      addMessage({
        sender: "ai",
        esError: true,
        text: "No pude responder en este momento. Inténtalo de nuevo.",
      });
    } finally {
      setIsThinking(false);
    }
  };

  return {
    messages,
    surfaces,
    blocks,
    notes,
    notesLoading,
    isThinking,
    canSend,
    // La app responde por su cuenta (p. ej. confirma que marcó un bloque).
    notify: (text) => addMessage({ sender: "ai", text }),
    // El usuario escribió un mensaje.
    sendText: (text) => sendTurn({ type: "text", text }, text),
    // El usuario tocó algo que la app no resuelve por sí misma: vuelve al
    // agente como un mensaje "action" del protocolo.
    sendAction: (action) =>
      sendTurn({ type: "action", action }, action.userMessage ?? action.name),
  };
}
