import { useDispatch } from "react-redux";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSesion } from "../context/SesionContext";
import { hydrateBlocks } from "../store/scheduleSlice";
import { cerrarSesion } from "../services/auth";

export function useCerrarSesion() {
  const { cerrarSesion: cerrarContexto } = useSesion();
  const dispatch = useDispatch();

  return async () => {
    try {
      await cerrarSesion();
      if (typeof cerrarContexto === "function") {
        await cerrarContexto();
      }
      dispatch(hydrateBlocks([]));
      await AsyncStorage.removeItem("stuhbit/v1");
    } catch (error) {
      console.warn("Error durante el cierre de sesión:", error);
    }
  };
}
