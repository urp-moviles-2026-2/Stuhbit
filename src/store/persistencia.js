// src/store/persistencia.js
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "stuhbit/v1";

export async function cargarBloques() {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEY);
    return json ? JSON.parse(json) : null;
  } catch (error) {
    console.warn("Error al leer AsyncStorage", error);
    return null;
  }
}

export function suscribirPersistencia(store) {
  const inicial = store.getState().schedule;
  let ultimo = {
    items: inicial.items,
    totalFocusSeconds: inicial.totalFocusSeconds,
  };

  store.subscribe(() => {
    const { items, totalFocusSeconds } = store.getState().schedule;
    if (
      items === ultimo.items &&
      totalFocusSeconds === ultimo.totalFocusSeconds
    ) {
      return;
    }

    ultimo = { items, totalFocusSeconds };

    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ items, totalFocusSeconds }),
    ).catch((e) => console.warn("Error al guardar en AsyncStorage", e));
  });
}
