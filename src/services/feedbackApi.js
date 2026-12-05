import { supabase } from "../lib/supabase";

export async function enviarFeedback(datos) {
  const { error } = await supabase.from("feedback").insert([
    {
      nombre: datos.nombre,
      correo: datos.correo,
      celular: datos.celular,
      tipo: datos.tipo,
      calificacion: datos.calificacion,
      mensaje: datos.mensaje,
      acepta_terminos: datos.aceptaTerminos,
    },
  ]);
  if (error) throw error;
}
