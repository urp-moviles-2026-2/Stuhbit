// src/services/auth.js
import { supabase } from "../lib/supabase";
import { Platform } from "react-native";
import * as WebBrowser from "expo-web-browser";
import { makeRedirectUri } from "expo-auth-session";

WebBrowser.maybeCompleteAuthSession();

const aUsuario = (u) =>
  u
    ? {
        id: u.id,
        correo: u.email,
        nombre: u.user_metadata?.nombre ?? u.email.split("@")[0],
      }
    : null;

export async function registrar({ nombre, correo, clave }) {
  const { data, error } = await supabase.auth.signUp({
    email: correo,
    password: clave,
    options: { data: { nombre } },
  });
  if (error) throw error;
  return aUsuario(data.user);
}

export async function iniciarSesion(correo, clave) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: correo,
    password: clave,
  });
  if (error) throw error;
  return aUsuario(data.user);
}

// src/services/auth.js
export async function iniciarSesionConGoogle() {
  console.log("🚀 EJECUTANDO iniciarSesionConGoogle()...");

  const redirectUrl =
    Platform.OS === "web"
      ? window.location.origin
      : makeRedirectUri({
          scheme: "stuhbit-nuevo",
          preferLocalhost: false,
        });

  console.log("🔗 REDIRECT URL GENERADA EN EXPO:", redirectUrl);

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      scopes:
        "https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/calendar.events.readonly",
      redirectTo: redirectUrl,
      skipBrowserRedirect: Platform.OS !== "web",
      queryParams: {
        access_type: "offline",
        prompt: "consent",
      },
    },
  });

  if (error) throw error;

  if (Platform.OS !== "web" && data?.url) {
    const res = await WebBrowser.openAuthSessionAsync(data.url, redirectUrl);

    if (res.type === "success" && res.url) {
      // Extraer parámetros del fragmento hash (#) o query (?)
      const urlObj = new URL(res.url);
      const rawParams = urlObj.hash ? urlObj.hash.substring(1) : urlObj.search;
      const params = new URLSearchParams(rawParams);

      const accessToken = params.get("access_token");
      const refreshToken = params.get("refresh_token");

      // Buscar provider_token con diferentes llaves por retrocompatibilidad
      const providerToken =
        params.get("provider_token") ||
        params.get("provider_access_token") ||
        params.get("google_access_token");

      if (accessToken && refreshToken) {
        const { data: sessionData, error: sessionError } =
          await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

        if (sessionError) throw sessionError;

        const tokenFinal = providerToken || sessionData.session?.provider_token;
        console.log(
          "🔑 Token de Google obtenido con éxito:",
          tokenFinal ? "SI" : "NO",
        );

        return {
          session: sessionData.session,
          providerToken: tokenFinal,
        };
      }
    }
  }

  return data;
}

export async function cerrarSesion() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export function escucharSesion(callback) {
  const { data } = supabase.auth.onAuthStateChange((_evento, sesion) =>
    callback(aUsuario(sesion?.user)),
  );
  return () => data.subscription?.unsubscribe();
}

export async function obtenerToken() {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

/**
 * Obtiene el Access Token de Google (provider_token) otorgado por Supabase Auth
 */
export async function obtenerGoogleProviderToken() {
  const { data } = await supabase.auth.getSession();
  return data.session?.provider_token ?? null;
}

export function mensajeDeAuth(error) {
  if (error?.code === "invalid_credentials")
    return "Correo o contraseña incorrectos.";
  if (error?.code === "user_already_exists")
    return "Ya existe una cuenta con este correo.";
  if (error?.code === "weak_password")
    return "La contraseña debe tener al menos 6 caracteres.";
  if (error?.name === "AuthRetryableFetchError")
    return "Sin conexión a internet. Inténtalo de nuevo.";
  return error?.message || "No se pudo completar la operación.";
}
