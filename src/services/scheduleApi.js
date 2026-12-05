import { supabase } from "../lib/supabase";

export async function fetchMisBloques() {
  const { data, error } = await supabase
    .from("schedule_blocks")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data.map((b) => ({
    id: b.id,
    title: b.title,
    course: b.course,
    day: b.day,
    startTime: b.start_time,
    endTime: b.end_time,
    status: b.status || "pendiente",
    notes: b.notes || "",
  }));
}

export async function insertBloqueRemoto(bloque) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("No hay una sesión activa en Supabase.");
  }

  const { data, error } = await supabase
    .from("schedule_blocks")
    .insert([
      {
        user_id: user.id,
        title: bloque.titulo || bloque.title,
        course: bloque.curso || bloque.course,
        day: bloque.dia || bloque.day || "Jueves",
        start_time: bloque.horaInicio || bloque.startTime || "08:00",
        end_time: bloque.horaFin || bloque.endTime || "10:00",
        status: bloque.status || "pendiente",
        notes: bloque.notes || "",
      },
    ])
    .select()
    .single();

  if (error) throw error;

  return {
    id: data.id,
    title: data.title,
    course: data.course,
    day: data.day,
    startTime: data.start_time,
    endTime: data.end_time,
    status: data.status,
    notes: data.notes,
  };
}

// src/services/scheduleApi.js
export async function eliminarBloqueRemoto(blockId) {
  if (__DEV__) console.log("🗑️ Intentando borrar en Supabase el ID:", blockId);

  if (!blockId) {
    throw new Error("ID de bloque no válido o no definido.");
  }

  const { data, error } = await supabase
    .from("schedule_blocks")
    .delete()
    .eq("id", blockId)
    .select(); // Agregar .select() ayuda a confirmar cuántas filas fueron eliminadas

  if (error) {
    console.error("❌ Error Supabase DELETE:", error);
    throw error;
  }

  if (__DEV__) console.log("✅ Filas eliminadas en Supabase:", data);
  return data;
}

export async function fetchMisCursos() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data, error } = await supabase
    .from("courses")
    .select("*")
    .eq("user_id", user.id)
    .order("name", { ascending: true });

  if (error) {
    console.error("❌ Error al obtener cursos de Supabase:", error);
    throw error;
  }

  return data || [];
}

export async function actualizarEstadoRemoto(id, status) {
  const { error } = await supabase
    .from("schedule_blocks")
    .update({ status })
    .eq("id", id);
  if (error) throw error;
}
