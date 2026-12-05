// src/services/notesApi.js
import { supabase } from "../lib/supabase.js";

/**
 * Obtiene los apuntes del usuario autenticado ordenados por fecha de creación
 */
export async function fetchMisApuntes() {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("notes")
    .select("*, courses(name, code)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("❌ Error al obtener apuntes de Supabase:", error);
    throw error;
  }

  return data || [];
}

/**
 * Obtiene el catálogo de cursos del usuario para los filtros superiores
 */
export async function fetchCursosFiltro() {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("courses")
    .select("id, name, code")
    .eq("user_id", user.id)
    .order("name", { ascending: true });

  if (error) {
    console.error("❌ Error al obtener cursos:", error);
    throw error;
  }

  return data || [];
}

/**
 * Inserta un nuevo apunte en la base de datos Supabase
 */
export async function insertApunteRemoto(payload) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Usuario no autenticado");

  const nuevoApunte = {
    user_id: user.id,
    course_id: payload.course_id,
    title: payload.title,
    content: payload.content || payload.summary || "",
    file_url: payload.file_url || null,
    file_type: payload.file_type || "NOTA",
  };

  const { data, error } = await supabase
    .from("notes")
    .insert([nuevoApunte])
    .select("*, courses(name, code)")
    .single();

  if (error) {
    console.error("❌ Error al guardar apunte en Supabase:", error);
    throw error;
  }

  return data;
}

export async function subirImagenApunte(fileUri, userId) {
  if (!fileUri) return null;
  // Si ya es una URL remota de Supabase, la retornamos directamente
  if (fileUri.startsWith("http")) return fileUri;

  const fileExt = fileUri.split(".").pop() || "jpg";
  const fileName = `${userId}/${Date.now()}.${fileExt}`;

  // Leer la imagen local y convertirla para Storage
  const response = await fetch(fileUri);
  const blob = await response.blob();
  const arrayBuffer = await new Response(blob).arrayBuffer();

  const { data, error } = await supabase.storage
    .from("notes-images")
    .upload(fileName, arrayBuffer, {
      contentType: `image/${fileExt === "png" ? "png" : "jpeg"}`,
      upsert: true,
    });

  if (error) throw error;

  const { data: publicUrlData } = supabase.storage
    .from("notes-images")
    .getPublicUrl(fileName);

  return publicUrlData.publicUrl;
}

/**
 * Obtiene el detalle de un solo apunte por su ID en Supabase
 */
export async function fetchApuntePorId(noteId) {
  const { data, error } = await supabase
    .from("notes")
    .select("*, courses(name, code)")
    .eq("id", noteId)
    .single();

  if (error) {
    console.error("❌ Error al obtener el apunte:", error);
    throw error;
  }

  return data;
}

/**
 * Elimina un apunte de Supabase por su ID
 */
export async function deleteApunteRemoto(noteId) {
  const { error } = await supabase.from("notes").delete().eq("id", noteId);

  if (error) {
    console.error("❌ Error al eliminar apunte:", error);
    throw error;
  }

  return true;
}

/**
 * Actualiza el título y/o contenido de un apunte en Supabase
 */
export async function updateApunteRemoto(noteId, payload) {
  const { data, error } = await supabase
    .from("notes")
    .update({
      title: payload.title,
      content: payload.content,
    })
    .eq("id", noteId)
    .select("*, courses(name, code)")
    .single();

  if (error) {
    console.error("❌ Error al actualizar apunte:", error);
    throw error;
  }

  return data;
}
