// =============================================================================
// Agente de demostración (sin IA)
// =============================================================================
// Responde con reglas por palabras clave. Sirve para probar la interfaz sin
// gastar la cuota de Gemini: EXPO_PUBLIC_CHAT_AGENT=demo en el .env.
// Devuelve el mismo formato que el modelo: { text, a2ui }.
// =============================================================================

import { FUNCIONALIDADES } from "../../ai/funcionalidades";
import { STATUS } from "../../store/scheduleSlice";
import { A2UI_VERSION } from "../protocol";
import { CATALOG_ID } from "../catalog";
import { esHoy, sinTildes } from "../fecha";

const surface = (surfaceId, components, dataModel) => [
  {
    version: A2UI_VERSION,
    createSurface: {
      surfaceId,
      catalogId: CATALOG_ID,
      components,
      ...(dataModel && { dataModel }),
    },
  },
];

const listaDeBloques = (surfaceId, titulo, blocks) =>
  surface(
    surfaceId,
    [
      { id: "root", component: "Column", children: ["titulo", "lista"] },
      { id: "titulo", component: "Subtitle", text: titulo },
      {
        id: "lista",
        component: "Column",
        children: { path: "/blocks", componentId: "tarjeta" },
      },
      { id: "tarjeta", component: "BlockCard", blockId: { "@path": "id" } },
    ],
    { blocks: blocks.slice(0, 6).map((b) => ({ id: b.id })) },
  );

export const demoAgent = async ({ turn, blocks, notes, surfaceId }) => {
  const crudo =
    turn.type === "action"
      ? (turn.action.context?.query ?? turn.action.userMessage ?? "")
      : turn.text;
  const q = sinTildes(crudo);

  if (/progreso|avance|como voy/.test(q)) {
    return {
      text: "Este es tu progreso hasta ahora:",
      a2ui: surface(surfaceId, [{ id: "root", component: "ProgressSummary" }]),
    };
  }

  if (/pendiente/.test(q)) {
    const lista = blocks.filter((b) => b.status === STATUS.PENDIENTE);
    if (!lista.length)
      return { text: "No tienes bloques pendientes. ¡Buen trabajo!", a2ui: [] };
    return {
      text: `Tienes ${lista.length} bloque(s) pendiente(s):`,
      a2ui: listaDeBloques(surfaceId, "Pendientes", lista),
    };
  }

  if (/hoy/.test(q)) {
    const lista = blocks.filter((b) => esHoy(b.day));
    if (!lista.length)
      return { text: "No tienes bloques agendados para hoy.", a2ui: [] };
    return {
      text: "Esto tienes para hoy:",
      a2ui: listaDeBloques(surfaceId, "Hoy", lista),
    };
  }

  if (/bloque|cronograma/.test(q)) {
    if (!blocks.length)
      return { text: "Aún no tienes bloques en tu cronograma.", a2ui: [] };
    return {
      text: "Estos son tus bloques:",
      a2ui: listaDeBloques(surfaceId, "Mis bloques", blocks),
    };
  }

  if (/apunte|nota/.test(q)) {
    if (!notes.length) return { text: "Aún no tienes apuntes.", a2ui: [] };
    return {
      text: "Estos son tus apuntes más recientes:",
      a2ui: surface(
        surfaceId,
        [
          { id: "root", component: "Column", children: ["titulo", "lista"] },
          { id: "titulo", component: "Subtitle", text: "Apuntes" },
          {
            id: "lista",
            component: "Column",
            children: { path: "/notes", componentId: "tarjeta" },
          },
          { id: "tarjeta", component: "NoteCard", noteId: { "@path": "id" } },
        ],
        { notes: notes.slice(0, 5).map((n) => ({ id: n.id })) },
      ),
    };
  }

  // Por defecto: lo que se puede hacer, con un botón por funcionalidad.
  const conRuta = FUNCIONALIDADES.filter((f) => f.ruta);
  return {
    text: "Puedo mostrarte tus bloques, apuntes y progreso, o llevarte a cualquier sección:",
    a2ui: surface(surfaceId, [
      {
        id: "root",
        component: "Row",
        children: conRuta.map((f) => `b_${f.id.replace(/-/g, "_")}`),
      },
      ...conRuta.map((f) => ({
        id: `b_${f.id.replace(/-/g, "_")}`,
        component: "Button",
        label: f.titulo,
        action: {
          event: { name: "openFeature", context: { featureId: f.id } },
        },
      })),
    ]),
  };
};
