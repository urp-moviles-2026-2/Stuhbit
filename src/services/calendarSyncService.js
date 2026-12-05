// src/services/calendarSyncService.js
import * as FileSystem from "expo-file-system";
import ICAL from "ical.js";
import { supabase } from "../lib/supabase.js";

/**
 * 1. Lee y parsea un archivo .ics real extrayendo solo asignaturas
 */
export async function parsearArchivoICS(fileUri) {
  try {
    const fileContent = await FileSystem.readAsStringAsync(fileUri);
    const jcalData = ICAL.parse(fileContent);
    const comp = new ICAL.Component(jcalData);
    const vevents = comp.getAllSubcomponents("vevent");

    return vevents
      .map((vevent) => {
        const event = new ICAL.Event(vevent);
        const titulo = event.summary || "Asignatura General";
        const courseCode = titulo.slice(0, 7).toUpperCase().replace(/\s+/g, "");

        return {
          title: titulo,
          course: titulo,
          courseCode: courseCode,
        };
      })
      .filter((evt) => evt.title);
  } catch (error) {
    console.error("Error al parsear el archivo .ics:", error);
    throw new Error("El archivo .ics no tiene un formato válido.");
  }
}

/**
 * 2. Consulta los eventos ignorando calendarios de festivos
 */
export async function obtenerEventosGoogleCalendar(accessToken) {
  try {
    const hoyInicio = new Date();
    hoyInicio.setHours(0, 0, 0, 0);
    const timeMinISO = hoyInicio.toISOString();

    const limiteTreintaDias = new Date(hoyInicio);
    limiteTreintaDias.setDate(limiteTreintaDias.getDate() + 30);
    limiteTreintaDias.setHours(23, 59, 59, 999);
    const timeMaxISO = limiteTreintaDias.toISOString();

    if (__DEV__)
      console.log(
        `🔍 [Google API] Consultando asignaturas entre ${timeMinISO} y ${timeMaxISO}`,
      );

    const listRes = await fetch(
      "https://www.googleapis.com/calendar/v3/users/me/calendarList",
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    );

    if (!listRes.ok) {
      const errBody = await listRes.json();
      throw new Error(
        `Google API List Error: ${errBody.error?.message || listRes.statusText}`,
      );
    }

    const listData = await listRes.json();
    const todosCalendarios = listData.items || [{ id: "primary" }];

    // 🛑 FILTRO CRÍTICO: Ignorar calendarios de feriados / festivos de Google
    const calendariosValidos = todosCalendarios.filter((cal) => {
      const id = (cal.id || "").toLowerCase();
      const summary = (cal.summary || "").toLowerCase();

      const esFestivo =
        id.includes("holiday") ||
        id.includes("#holiday") ||
        summary.includes("festivo") ||
        summary.includes("feriado") ||
        summary.includes("holidays");

      return !esFestivo;
    });

    if (__DEV__)
      console.log(
        `📅 Calendarios de asignaturas filtrados (${calendariosValidos.length}):`,
        calendariosValidos.map((c) => c.summary || c.id),
      );

    let todosLosItems = [];

    for (const cal of calendariosValidos) {
      const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(
        cal.id,
      )}/events?timeMin=${encodeURIComponent(
        timeMinISO,
      )}&timeMax=${encodeURIComponent(
        timeMaxISO,
      )}&singleEvents=true&orderBy=startTime&maxResults=100`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (res.ok) {
        const data = await res.json();
        if (data.items && data.items.length > 0) {
          todosLosItems = [...todosLosItems, ...data.items];
        }
      }
    }

    return todosLosItems
      .filter((item) => {
        // Descartar eventos sin título o eventos de día completo (comunes en feriados/recordatorios)
        if (!item.summary) return false;
        if (item.start && item.start.date && !item.start.dateTime) return false;
        return true;
      })
      .map((item) => {
        const titulo = item.summary || "Asignatura General";
        const courseCode = titulo.slice(0, 7).toUpperCase().replace(/\s+/g, "");

        return {
          title: titulo,
          course: titulo,
          courseCode: courseCode,
        };
      });
  } catch (error) {
    console.error("Error al obtener eventos de Google Calendar:", error);
    throw error;
  }
}

/**
 * 3. Guarda únicamente las asignaturas únicas en la tabla `courses` de Supabase
 */
export async function guardarEventosEnSupabase(eventosParsed, userId) {
  if (!eventosParsed || eventosParsed.length === 0) return [];

  const asignaturasUnicas = new Map();

  for (const evt of eventosParsed) {
    const nombre = evt.course || evt.title || "Asignatura General";
    const codigo =
      evt.courseCode || nombre.slice(0, 7).toUpperCase().replace(/\s+/g, "");

    if (!asignaturasUnicas.has(codigo)) {
      asignaturasUnicas.set(codigo, nombre);
    }
  }

  const cursosProcesados = [];

  for (const [codigo, nombre] of asignaturasUnicas.entries()) {
    const { data: cursoExistente } = await supabase
      .from("courses")
      .select("*")
      .eq("user_id", userId)
      .eq("code", codigo)
      .maybeSingle();

    if (cursoExistente) {
      cursosProcesados.push(cursoExistente);
    } else {
      const { data: nuevoCurso, error } = await supabase
        .from("courses")
        .insert({
          user_id: userId,
          name: nombre,
          code: codigo,
        })
        .select()
        .single();

      if (!error && nuevoCurso) {
        cursosProcesados.push(nuevoCurso);
      } else if (error) {
        console.error(`Error al insertar la asignatura ${nombre}:`, error);
      }
    }
  }

  if (__DEV__)
    console.log(
      `✅ ${cursosProcesados.length} asignaturas filtradas guardadas en la tabla courses.`,
    );
  return cursosProcesados;
}
