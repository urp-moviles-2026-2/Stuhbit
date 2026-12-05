// src/context/SesionContext.js
import React, {
  createContext,
  useState,
  useContext,
  useMemo,
  useEffect,
  useCallback,
} from "react";
import * as WebBrowser from "expo-web-browser";
import * as AuthSession from "expo-auth-session";
import { supabase } from "../lib/supabase";

WebBrowser.maybeCompleteAuthSession();

const SesionContext = createContext(null);

export function SesionProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  // 1. Escuchar y sincronizar el estado de la sesión con Supabase Auth
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUsuario({
          id: session.user.id,
          correo: session.user.email,
          nombre:
            session.user.user_metadata?.full_name ||
            session.user.user_metadata?.name ||
            session.user.user_metadata?.nombre ||
            session.user.email?.split("@")[0],
          foto: session.user.user_metadata?.avatar_url || null,
        });
      } else {
        setUsuario(null);
      }
      setCargando(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUsuario({
          id: session.user.id,
          correo: session.user.email,
          nombre:
            session.user.user_metadata?.full_name ||
            session.user.user_metadata?.name ||
            session.user.user_metadata?.nombre ||
            session.user.email?.split("@")[0],
          foto: session.user.user_metadata?.avatar_url || null,
        });
      } else {
        setUsuario(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // 2. Método para inicio de sesión clásico / manual
  const iniciarSesion = useCallback((datosUsuario) => {
    setUsuario(datosUsuario);
  }, []);

  // 3. Método para inicio de sesión con Google vía Supabase OAuth
  const iniciarSesionConGoogle = useCallback(async () => {
    try {
      const redirectUrl = AuthSession.makeRedirectUri({
        scheme: "stuhbit",
      });

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: redirectUrl,
          skipBrowserRedirect: false,
        },
      });

      if (error) throw error;

      if (data?.url) {
        const result = await WebBrowser.openAuthSessionAsync(
          data.url,
          redirectUrl,
        );

        if (result.type === "success" && result.url) {
          const { queryParams } = AuthSession.parseUri(result.url);
          if (queryParams?.access_token && queryParams?.refresh_token) {
            await supabase.auth.setSession({
              access_token: queryParams.access_token,
              refresh_token: queryParams.refresh_token,
            });
          }
        }
      }
    } catch (error) {
      console.error("Error al iniciar sesión con Google:", error);
      throw error;
    }
  }, []);

  // 4. Método para cierre de sesión global
  const cerrarSesion = useCallback(async () => {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.warn("Error al cerrar sesión en Supabase:", error);
    } finally {
      setUsuario(null);
    }
  }, []);

  const valorContexto = useMemo(
    () => ({
      usuario,
      setUsuario,
      estaLogueado: !!usuario,
      cargando,
      iniciarSesion,
      iniciarSesionConGoogle,
      cerrarSesion,
    }),
    [usuario, cargando, iniciarSesion, iniciarSesionConGoogle, cerrarSesion],
  );

  return (
    <SesionContext.Provider value={valorContexto}>
      {children}
    </SesionContext.Provider>
  );
}

export function useSesion() {
  const context = useContext(SesionContext);
  if (!context) {
    throw new Error("useSesion debe usarse dentro de un SesionProvider");
  }
  return context;
}
