// src/components/ErrorBoundary.js
// En producción no hay pantalla roja: sin esto, un error de render cierra la
// app en silencio. Aquí lo atrapamos, lo reportamos a Sentry y ofrecemos
// reintentar.
import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { colors, spacing, fontSize, radius } from "../theme";
import { captureException } from "../utils/sentry";

export default class ErrorBoundary extends React.Component {
  state = { huboError: false };

  static getDerivedStateFromError() {
    return { huboError: true };
  }

  componentDidCatch(error, info) {
    try {
      captureException(error, {
        extra: { componentStack: info?.componentStack },
      });
    } catch {
      // Si el reporte falla no debe romper la pantalla de error.
    }
    if (__DEV__) console.error("ErrorBoundary:", error);
  }

  reintentar = () => this.setState({ huboError: false });

  render() {
    if (!this.state.huboError) return this.props.children;

    return (
      <View style={styles.root}>
        <Text style={styles.titulo}>Algo salió mal</Text>
        <Text style={styles.texto}>
          Ocurrió un error inesperado. Ya lo reportamos al equipo. Puedes
          intentar de nuevo.
        </Text>
        <Pressable style={styles.boton} onPress={this.reintentar}>
          <Text style={styles.botonTexto}>Reintentar</Text>
        </Pressable>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
    gap: spacing.sm,
    backgroundColor: colors.background,
  },
  titulo: {
    fontSize: fontSize.xl,
    fontWeight: "800",
    color: colors.text,
  },
  texto: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },
  boton: {
    marginTop: spacing.sm,
    paddingHorizontal: 28,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  botonTexto: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: fontSize.sm,
  },
});
