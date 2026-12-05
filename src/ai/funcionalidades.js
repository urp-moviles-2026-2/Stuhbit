// src/ai/funcionalidades.js
// Única fuente de lo que el asistente puede ofrecer. Solo lo que la app YA hace.
// `ruta` (opcional) es a dónde lleva el botón del chat. Sin `ruta` no hay botón
// (p. ej. "detalle-bloque" necesita el id de un bloque concreto).
export const FUNCIONALIDADES = [
  {
    id: "cronograma",
    titulo: "Cronograma",
    descripcion:
      "Agendar bloques de estudio por curso, día y horario, y ver su estado (pendiente, en curso o completado)",
    ruta: ["Main", { screen: "CronogramaTab" }],
  },
  {
    id: "detalle-bloque",
    titulo: "Detalle de bloque",
    descripcion:
      "Ver la información de un bloque, cambiar su estado e iniciar una sesión de enfoque desde ahí",
  },
  {
    id: "enfoque",
    titulo: "Modo Enfoque",
    descripcion:
      "Sesiones de estudio con temporizador estilo Pomodoro; el tiempo enfocado se acumula y se muestra un comprobante al terminar",
    ruta: ["Main", { screen: "EnfoqueTab" }],
  },
  {
    id: "calendario",
    titulo: "Calendario",
    descripcion: "Ver tus bloques de estudio organizados en un calendario",
    ruta: ["Main", { screen: "CalendarioTab" }],
  },
  {
    id: "apuntes",
    titulo: "Apuntes",
    descripcion:
      "Subir, consultar y abrir el detalle de tus apuntes de estudio",
    ruta: ["Main", { screen: "ApuntesTab" }],
  },
  {
    id: "perfil",
    titulo: "Perfil y ajustes",
    descripcion:
      "Ver los datos de tu cuenta, acceder a ajustes y cerrar sesión",
    ruta: ["Perfil"],
  },
  {
    id: "feedback",
    titulo: "Contacto y feedback",
    descripcion:
      "Enviar sugerencias, reportar errores o hacer consultas al equipo",
    ruta: ["ContactoFeedback"],
  },
];

export const buscarFuncionalidad = (id) =>
  FUNCIONALIDADES.find((f) => f.id === id);
