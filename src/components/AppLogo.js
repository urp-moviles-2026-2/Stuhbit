// src/components/AppLogo.js
// Ícono propio de la app (assets/icon.png) para usarlo dentro de las pantallas.
import React from "react";
import { Image, StyleSheet } from "react-native";

export default function AppLogo({ size = 64, style }) {
  return (
    <Image
      source={require("../../assets/icon.png")}
      style={[
        styles.logo,
        { width: size, height: size, borderRadius: size * 0.3 },
        style,
      ]}
      resizeMode="cover"
      accessibilityLabel="Logo de Stuhbit"
    />
  );
}

const styles = StyleSheet.create({
  logo: { backgroundColor: "transparent" },
});
