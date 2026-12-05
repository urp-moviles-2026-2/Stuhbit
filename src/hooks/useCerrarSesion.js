import { useDispatch } from "react-redux";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSesion } from "../context/SesionContext";
import { resetSchedule } from "../store/scheduleSlice";

// Misma clave que usa src/store/persistencia.js
const CLAVE_PERSISTENCIA = "stuhbit/v1";

// Logout completo (LAB-06 req. 7): cierra la sesión en el servidor y limpia
// el store y la persistencia para que otra cuenta no vea datos de la anterior.
export function useCerrarSesion() {
  const { cerrarSesion } = useSesion();
  const dispatch = useDispatch();

  return async () => {
    try {
      await cerrarSesion();
    } finally {
      dispatch(resetSchedule());
      await AsyncStorage.removeItem(CLAVE_PERSISTENCIA).catch(() => {});
    }
  };
}
