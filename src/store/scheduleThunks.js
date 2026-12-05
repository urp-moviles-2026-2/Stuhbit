import { updateBlock } from "./scheduleSlice";
import { actualizarEstadoRemoto } from "../services/scheduleApi";

export const cambiarEstadoBloque = (id, status) => async (dispatch) => {
  dispatch(updateBlock({ id, status })); // UI inmediata
  try {
    await actualizarEstadoRemoto(id, status);
  } catch (e) {
    console.warn("No se pudo guardar el estado en Supabase:", e.message);
  }
};
