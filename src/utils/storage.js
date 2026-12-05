// src/utils/storage.js
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

export const removeStorageItem = async (key) => {
  if (Platform.OS === "web") {
    try {
      window.localStorage.removeItem(key);
    } catch (e) {
      console.warn("Error borrando localStorage en web:", e);
    }
  } else {
    await SecureStore.deleteItemAsync(key);
  }
};

export const getStorageItem = async (key) => {
  if (Platform.OS === "web") {
    return window.localStorage.getItem(key);
  }
  return await SecureStore.getItemAsync(key);
};
