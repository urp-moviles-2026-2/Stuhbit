// src/context/SesionContext.js
import React, {
  createContext,
  useState,
  useContext,
  useMemo,
  useEffect,
  useCallback,
} from "react";
import {
  escucharSesion,
  obtenerUsuarioActual,
  cerrarSesion as cerrarSesionServicio,
} from "../services/auth";

// Este archivo ya no importa el SDK: todo pasa por src/services/auth.js.
const SesionContext = createContext(null);

// Tres estados (LAB-06): mientras el SDK restaura la sesión guardada no
// sabemos si hay usuario, y mostrar Login en ese lapso haría parpadear la UI.
export const ESTADO_SESION = {
  CARGANDO: "cargando",
  SIN_SESION: "sinSesion",
  CON_SESION: "conSesion",
};

export function SesionProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;

    // 1. Restaurar la sesión guardada (el SDK renueva el token si hace falta).
    obtenerUsuarioActual()
      .then((u) => {
        if (activo) setUsuario(u);
      })
      .catch((e) => console.warn("No se pudo restaurar la sesión:", e))
      .finally(() => {
        if (activo) setCargando(false);
      });

    // 2. Escuchar login, logout y renovaciones de token.
    const dejarDeEscuchar = escucharSesion((u) => {
      if (!activo) return;
      setUsuario(u);
      setCargando(false);
    });

    return () => {
      activo = false;
      dejarDeEscuchar();
    };
  }, []);

  const iniciarSesion = useCallback((datosUsuario) => {
    setUsuario(datosUsuario);
  }, []);

  const cerrarSesion = useCallback(async () => {
    try {
      await cerrarSesionServicio();
    } catch (error) {
      console.warn("Error al cerrar sesión en el servidor:", error);
    } finally {
      setUsuario(null);
    }
  }, []);

  const valorContexto = useMemo(() => {
    const estado = cargando
      ? ESTADO_SESION.CARGANDO
      : usuario
        ? ESTADO_SESION.CON_SESION
        : ESTADO_SESION.SIN_SESION;

    return {
      usuario,
      estado,
      cargando,
      estaLogueado: estado === ESTADO_SESION.CON_SESION,
      iniciarSesion,
      cerrarSesion,
    };
  }, [usuario, cargando, iniciarSesion, cerrarSesion]);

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
