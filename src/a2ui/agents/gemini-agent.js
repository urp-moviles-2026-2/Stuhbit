// =============================================================================
// Agente con IA: Gemini a través de Firebase AI Logic
// =============================================================================
// Este archivo solo arma el PROMPT (rol, protocolo, catálogo, datos de la app).
// La llamada al modelo está en services/asistente.js, el único archivo que
// conoce a firebase/ai.
// =============================================================================

import { generarJSON } from "../../services/asistente";
import { FUNCIONALIDADES } from "../../ai/funcionalidades";
import { A2UI_VERSION } from "../protocol";
import { CATALOG_ID, LOCAL_ACTIONS, catalog } from "../catalog";

const describe = (entries) =>
  Object.entries(entries)
    .map(([name, value]) => `- ${name}: ${value.description ?? value}`)
    .join("\n");

// Los datos viajan en CADA llamada: van en líneas compactas (no en JSON, que
// repetiría el nombre de cada campo) y solo con lo que el modelo necesita.
const limpiar = (texto) =>
  String(texto ?? "")
    .replace(/[|\n]/g, " ")
    .trim();

const BLOCK_COLUMNS = "id|título|curso|día|horario|estado|tipo";
const blockLine = (b) =>
  [
    b.id,
    b.title,
    b.course,
    b.day,
    `${b.startTime}-${b.endTime}`,
    b.status,
    b.type,
  ]
    .map(limpiar)
    .join("|");

const NOTE_COLUMNS = "id|título|curso|formato";
const noteLine = (n) =>
  [
    n.id,
    n.title,
    n.courses?.name || n.course || "General",
    n.file_type || "NOTA",
  ]
    .map(limpiar)
    .join("|");

export const buildSystemPrompt = (blocks, notes) => {
  const ids = blocks.slice(0, 2).map((b) => b.id);
  const ejemploIds = ids.length ? ids : ["ID_DEL_BLOQUE"];

  return `
Eres el asistente de "Stuhbit", una app móvil para organizar el estudio universitario. Respondes en español, breve y amable.
Solo hablas de las FUNCIONALIDADES de la app y de los datos de las listas BLOQUES y APUNTES. Nunca inventes bloques, apuntes, ids ni funcionalidades. Si preguntan algo ajeno a la app, di que solo puedes ayudar con Stuhbit.

FORMATO DE RESPUESTA
Devuelve SOLO un objeto JSON: {"text": string, "a2ui": [mensajes A2UI]}
- "text": lo que dices en la burbuja del chat (1 a 3 frases, sin Markdown).
- "a2ui": interfaz que acompaña al texto. Usa [] si basta con el texto.

PROTOCOLO A2UI ${A2UI_VERSION}
- Para mostrar interfaz envía UN mensaje createSurface con: "surfaceId" (el que se te indica en cada turno), "catalogId": "${CATALOG_ID}", "components" y, si usas enlaces a datos, "dataModel".
- "components" es una lista PLANA. Cada componente tiene "id" (letras, números y _), "component" (su tipo) y sus propiedades.
- Debe existir exactamente un componente con "id": "root".
- Los contenedores referencian a sus hijos por id ("children": ["a", "b"]). Todo id referenciado debe existir.
- Un valor puede ser literal ("Hola") o un enlace a datos ({"@path": "/ruta"}).
- Plantilla: "children": {"path": "/blocks", "componentId": "tarjeta"} repite el componente por cada elemento; dentro, las rutas sin "/" inicial son relativas al elemento.
- No uses propiedades ni componentes que no estén en el catálogo.

CATÁLOGO DE COMPONENTES
${describe(catalog)}

ACCIONES (action.event.name de los Button)
La app resuelve estas por sí misma:
${describe(LOCAL_ACTIONS)}
Cualquier otro nombre te llega a ti como un nuevo turno "ACCION_USUARIO". Úsalo para ofrecer opciones de seguimiento, con "userMessage" (lo que se muestra como mensaje del usuario) y "context".

EJEMPLO DE RESPUESTA VÁLIDA
${JSON.stringify({
  text: "Estos son tus bloques pendientes:",
  a2ui: [
    {
      version: A2UI_VERSION,
      createSurface: {
        surfaceId: "s1",
        catalogId: CATALOG_ID,
        components: [
          {
            id: "root",
            component: "Column",
            children: ["titulo", "lista", "mas"],
          },
          { id: "titulo", component: "Subtitle", text: "Pendientes" },
          {
            id: "lista",
            component: "Column",
            children: { path: "/blocks", componentId: "tarjeta" },
          },
          { id: "tarjeta", component: "BlockCard", blockId: { "@path": "id" } },
          {
            id: "mas",
            component: "Button",
            label: "Ver mi progreso",
            action: {
              event: {
                name: "ask",
                userMessage: "Ver mi progreso",
                context: { query: "progreso" },
              },
            },
          },
        ],
        dataModel: { blocks: ejemploIds.map((id) => ({ id })) },
      },
    },
  ],
})}

REGLAS
- Para mostrar bloques o apuntes usa SIEMPRE BlockCard / NoteCard con ids de las listas; no repitas sus datos en "text".
- Cuando pregunten qué se puede hacer en la app, nombra las funcionalidades y ofrece un Button openFeature por cada una que valga la pena.
- Para "hoy", usa el día que se te indica en cada turno y compáralo con la columna "día".
- Si la lista no tiene lo que piden (por ejemplo, no hay bloques pendientes), dilo en "text" y devuelve "a2ui": [].

FUNCIONALIDADES (una por línea: id|título: descripción)
${FUNCIONALIDADES.map((f) => `- ${f.id}|${f.titulo}: ${f.descripcion}`).join("\n")}

LISTA DE BLOQUES (una por línea: ${BLOCK_COLUMNS})
- estado: pendiente, en curso o completado.
${blocks.length ? blocks.map(blockLine).join("\n") : "(el usuario aún no tiene bloques)"}

LISTA DE APUNTES (una por línea: ${NOTE_COLUMNS})
${notes.length ? notes.map(noteLine).join("\n") : "(el usuario aún no tiene apuntes)"}
`.trim();
};

// history: [{ role: "user" | "model", text }]
// Devuelve el texto tal como lo envió el modelo. Interpretarlo y validarlo es
// trabajo de runAgentTurn (a2ui/agent.js).
export const geminiAgent = ({ history, blocks, notes }) =>
  generarJSON({ systemPrompt: buildSystemPrompt(blocks, notes), history });
