// src/services/asistente.js
// ÚNICO archivo que importa "firebase/ai". El resto de la app solo conoce
// generarJSON(): recibe el prompt de sistema y la conversación, y devuelve el
// texto que respondió el modelo (un JSON; quien lo llama lo valida).
import { getAI, getGenerativeModel, GoogleAIBackend } from "firebase/ai";
import { app } from "../lib/firebase";

const MODELO = process.env.EXPO_PUBLIC_GEMINI_MODEL || "gemini-3.5-flash-lite";

let modelo = null;
let promptDelModelo = null;

const obtenerModelo = (systemPrompt) => {
  if (!modelo || promptDelModelo !== systemPrompt) {
    const ai = getAI(app, { backend: new GoogleAIBackend() });
    modelo = getGenerativeModel(ai, {
      model: MODELO,
      systemInstruction: systemPrompt,
      // Pide JSON en vez de texto libre. Aun así hay que validar la respuesta.
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.4,
        maxOutputTokens: 2000,
      },
    });
    promptDelModelo = systemPrompt;
  }
  return modelo;
};

// history: [{ role: "user" | "model", text }]. Debe empezar con "user".
export async function generarJSON({ systemPrompt, history }) {
  const contents = history.map((entrada) => ({
    role: entrada.role,
    parts: [{ text: entrada.text }],
  }));
  const resultado = await obtenerModelo(systemPrompt).generateContent({
    contents,
  });
  return resultado.response.text();
}
