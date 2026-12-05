// src/components/KeyboardAvoid.js
// Envoltorio único para que el teclado no tape inputs ni botones.
//
// Por qué "padding" también en Android: desde Expo SDK 53 la app dibuja de
// borde a borde (edge-to-edge) y Android ya no reduce la ventana cuando sale
// el teclado, así que con behavior undefined el KeyboardAvoidingView no
// hace nada. Si algún día se cambia a react-native-keyboard-controller,
// solo hay que tocar este archivo.
import React from "react";
import { KeyboardAvoidingView, StyleSheet } from "react-native";

export default function KeyboardAvoid({
  children,
  style,
  offset = 0,
  ...props
}) {
  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={offset}
      style={[styles.flex, style]}
      {...props}
    >
      {children}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });
