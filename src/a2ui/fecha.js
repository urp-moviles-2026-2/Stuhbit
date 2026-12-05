// Fecha y hora actuales en palabras, para que el agente entienda "hoy".
const DIAS = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

export const sinTildes = (texto = "") =>
  texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

export const diaDeHoy = (fecha = new Date()) => DIAS[fecha.getDay()];

export const describirAhora = (fecha = new Date()) => {
  const hora = fecha.toLocaleTimeString("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `Hoy es ${diaDeHoy(fecha)}, ${hora}.`;
};

// "Hoy" es el valor que guardaba la versión anterior del modal de bloques.
export const esHoy = (dia, fecha = new Date()) =>
  sinTildes(dia) === "hoy" || sinTildes(dia) === sinTildes(diaDeHoy(fecha));
