// src/schemas/blockSchema.js
import { z } from "zod";

export const DIAS_SEMANA = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
];

export const NIVELES_PRIORIDAD = ["Normal", "Media", "Alta"];

// HH:MM de 00:00 a 23:59
const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const blockSchema = z
  .object({
    cursoId: z
      .string({ error: "Selecciona una asignatura" })
      .min(1, "Selecciona una asignatura"),
    titulo: z
      .string()
      .trim()
      .min(3, "Ingresa el título o meta (mínimo 3 caracteres)")
      .max(60, "El título no puede superar los 60 caracteres"),
    dia: z.enum(DIAS_SEMANA, { error: "Selecciona un día válido" }),
    horaInicio: z
      .string()
      .trim()
      .regex(timeRegex, "Formato inválido, usa HH:MM (ej. 08:30)"),
    horaFin: z
      .string()
      .trim()
      .regex(timeRegex, "Formato inválido, usa HH:MM (ej. 10:00)"),
    prioridad: z.enum(NIVELES_PRIORIDAD, { error: "Elige la prioridad" }),
    notas: z
      .string()
      .trim()
      .max(200, "Las notas no pueden superar los 200 caracteres")
      .optional(),
  })
  .refine(
    (d) => {
      // Si alguna hora tiene formato inválido, ya se reportó arriba.
      if (!timeRegex.test(d.horaInicio) || !timeRegex.test(d.horaFin)) {
        return true;
      }
      return d.horaInicio < d.horaFin; // "HH:MM" se compara bien como texto
    },
    {
      message: "La hora de fin debe ser posterior a la de inicio",
      path: ["horaFin"],
    },
  );

export const blockVacio = {
  cursoId: "",
  titulo: "",
  dia: "Lunes",
  horaInicio: "10:00",
  horaFin: "11:00",
  prioridad: "Media",
  notas: "",
};
