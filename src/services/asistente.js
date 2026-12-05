// src/services/asistente.js
// ÚNICO archivo que importa "firebase/ai". La pantalla solo conoce preguntar().
import { getAI, getGenerativeModel, GoogleAIBackend } from "firebase/ai";
import { app } from "../lib/firebase";
import { FUNCIONALIDADES, buscarFuncionalidad } from "../ai/funcionalidades";

const MODELO = process.env.EXPO_PUBLIC_GEMINI_MODEL || "gemini-3.5-flash-lite";
const LIMITE_HISTORIAL = 10; // el historial viaja en cada llamada: se recorta

const PROMPT_DE_SISTEMA = `
Eres el asistente de "Stuhbit", una app móvil para organizar el estudio universitario: cronograma de bloques de estudio, modo enfoque, calendario y apuntes.
Respondes en español, de forma breve y amable, en un máximo de 4 frases. No uses Markdown.

FUNCIONALIDADES DE LA APP (una por línea: id | título: descripción)
${FUNCIONALIDADES.map((f) => `- ${f.id} | ${f.titulo}: ${f.descripcion}`).join("\n")}

FORMATO DE RESPUESTA
Devuelve SOLO un objeto JSON: {"texto": string, "funcionalidades": [ids]}
- "texto": tu respuesta para la burbuja del chat.
- "funcionalidades": los ids de la lista que quieras ofrecer como botón. Usa [] si no aplica.

REGLAS
- Cuando pregunten qué se puede hacer en la app, menciona las funcionalidades y devuelve sus ids.
- Solo ofreces las funcionalidades de la lista, y solo ids de la lista. Nunca inventes otros.
- Si piden algo que la app no hace, dilo y sugiere la funcionalidad más cercana.
- Si preguntan algo que no tiene que ver con la app, responde que solo puedes ayudar con la app y usa [].
`.trim();

const ai = getAI(app, { backend: new GoogleAIBackend() });
const modelo = getGenerativeModel(ai, {
  model: MODELO,
  systemInstruction: PROMPT_DE_SISTEMA,
  generationConfig: {
    temperature: 0.4,
    maxOutputTokens: 800,
    responseMimeType: "application/json",
  },
});

// El modelo puede equivocarse: se valida todo. Si el JSON es inválido, se usa
// el texto tal cual y sin botones. Los ids que no existen en el catálogo se descartan.
function interpretar(crudo) {
  try {
    const dato = JSON.parse(crudo);
    const texto = typeof dato.texto === "string" ? dato.texto.trim() : "";
    if (!texto) throw new Error("sin texto");
    const ids = Array.isArray(dato.funcionalidades) ? dato.funcionalidades : [];
    const validas = [...new Set(ids)].filter((id) => buscarFuncionalidad(id));
    return { texto, funcionalidades: validas };
  } catch {
    return { texto: crudo.trim(), funcionalidades: [] };
  }
}

// historial: [{ rol: "usuario" | "asistente", texto }]
// Devuelve { texto, funcionalidades: [ids válidos] }
export async function preguntar(historial) {
  const recientes = historial.slice(-LIMITE_HISTORIAL);
  const inicio = recientes.findIndex((m) => m.rol === "usuario");
  if (inicio === -1)
    throw new Error("El historial no tiene mensajes del usuario");

  const contents = recientes.slice(inicio).map((m) => ({
    role: m.rol === "usuario" ? "user" : "model",
    parts: [{ text: m.texto }],
  }));

  const resultado = await modelo.generateContent({ contents });
  return interpretar(resultado.response.text());
}
