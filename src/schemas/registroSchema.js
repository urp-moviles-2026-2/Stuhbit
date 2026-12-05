// src/schemas/registroSchema.js
import { z } from "zod";

export const registroSchema = z
  .object({
    nombre: z
      .string()
      .trim()
      .min(3, "Escribe tu nombre completo (mínimo 3 caracteres)")
      .max(60, "El nombre no puede exceder los 60 caracteres"),
    correo: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, "El correo electrónico es obligatorio")
      .email("Ingresa un formato de correo válido"),
    clave: z
      .string()
      .min(6, "La contraseña debe tener al menos 6 caracteres")
      .max(50, "La contraseña no puede exceder los 50 caracteres")
      .regex(/\d/, "Incluye al menos un número"),
    confirmarClave: z.string().min(1, "Confirma tu contraseña"),
    aceptaTerminos: z.boolean(),
  })
  .refine((d) => d.clave === d.confirmarClave, {
    message: "Las contraseñas no coinciden",
    path: ["confirmarClave"],
  })
  .refine((d) => d.aceptaTerminos === true, {
    message: "Debes aceptar los términos para crear tu cuenta",
    path: ["aceptaTerminos"],
  });

export const registroVacio = {
  nombre: "",
  correo: "",
  clave: "",
  confirmarClave: "",
  aceptaTerminos: false,
};
