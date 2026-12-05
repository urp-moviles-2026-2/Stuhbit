// src/services/auth.js
import { supabase } from "../lib/supabase";
import { Platform } from "react-native";
import * as WebBrowser from "expo-web-browser";
import { makeRedirectUri } from "expo-auth-session";

WebBrowser.maybeCompleteAuthSession();

// Único lugar donde se traduce el usuario del proveedor al modelo de la app.
const aUsuario = (u) =>
  u
    ? {
        id: u.id,
        correo: u.email,
        nombre:
          u.user_metadata?.nombre ??
          u.user_metadata?.full_name ??
          u.user_metadata?.name ??
          u.email?.split("@")[0] ??
          "",
        foto: u.user_metadata?.avatar_url ?? null,
      }
    : null;

export async function registrar({ nombre, correo, clave }) {
  const { data, error } = await supabase.auth.signUp({
    email: correo,
    password: clave,
    options: { data: { nombre } },
  });
  if (error) throw error;

  // Con la confirmación de correo activa, Supabase no devuelve error si el
  // correo ya existe: devuelve un usuario sin identidades.
  if (data.user && data.user.identities?.length === 0) {
    const e = new Error("El correo ya está registrado");
    e.code = "user_already_exists";
    throw e;
  }

  return {
    usuario: aUsuario(data.user),
    // Sin sesión = el proyecto exige confirmar el correo antes de entrar.
    requiereConfirmacion: !data.session,
  };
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
  const redirectUrl =
    Platform.OS === "web"
      ? window.location.origin
      : makeRedirectUri({
          scheme: "stuhbit-nuevo",
          preferLocalhost: false,
        });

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
        if (__DEV__)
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

// Sesión guardada por el SDK (restaurar al abrir la app).
export async function obtenerUsuarioActual() {
  const { data } = await supabase.auth.getSession();
  return aUsuario(data.session?.user);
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
  if (error?.code === "email_not_confirmed")
    return "Confirma tu correo antes de iniciar sesión.";
  if (error?.code === "over_email_send_rate_limit")
    return "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.";
  if (
    error?.name === "AuthRetryableFetchError" ||
    /network request failed|failed to fetch/i.test(error?.message || "")
  )
    return "Sin conexión a internet. Inténtalo de nuevo.";
  return error?.message || "No se pudo completar la operación.";
}
