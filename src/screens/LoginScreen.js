// src/screens/LoginScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

import { colors, palette, radius, spacing, fontSize } from "../theme";
import { useSesion } from "../context/SesionContext";

// 1. Importar las funciones de autenticación desde auth.js
import {
  iniciarSesion as loginSupabase,
  iniciarSesionConGoogle,
  mensajeDeAuth,
} from "../services/auth";

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  const { iniciarSesion: setSesionContexto } = useSesion();

  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [cargando, setCargando] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!correo || !password) {
      Alert.alert(
        "Campos requeridos",
        "Por favor ingresa tu correo y contraseña.",
      );
      return;
    }

    try {
      setCargando(true);
      const usuarioSupabase = await loginSupabase(correo, password);
      setSesionContexto(usuarioSupabase);
    } catch (error) {
      const mensaje = mensajeDeAuth(error);
      Alert.alert("Error al iniciar sesión", mensaje);
    } finally {
      setCargando(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setCargando(true);
      // 2. Ejecutar la función estandarizada de auth.js
      await iniciarSesionConGoogle();
    } catch (error) {
      console.error("Error al iniciar sesión con Google:", error);
      Alert.alert(
        "Error de autenticación",
        error?.message || "No se pudo iniciar sesión con Google.",
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="dark" translucent backgroundColor="transparent" />

      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingBottom: spacing.xl + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Icono de App & Bienvenida */}
        <View style={styles.headerSection}>
          <View style={styles.appIconBox}>
            <Ionicons name="school" size={32} color="#FFFFFF" />
          </View>
          <Text style={styles.welcomeTitle}>Bienvenido a Stuhbit</Text>
          <Text style={styles.welcomeSub}>
            Planifica tus bloques y enfócate sin distracciones
          </Text>
        </View>

        {/* Botón Google OAuth */}
        <Pressable
          style={({ pressed }) => [
            styles.googleButton,
            pressed && styles.pressed,
            cargando && styles.buttonDisabled,
          ]}
          onPress={handleGoogleLogin}
          disabled={cargando}
        >
          <Ionicons name="logo-google" size={20} color="#EA4335" />
          <Text style={styles.googleButtonText}>Continuar con Google</Text>
        </Pressable>

        {/* Divisor Visual */}
        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>o ingresa con tu correo</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Campo: Correo Institucional */}
        <Text style={styles.labelTitle}>Correo institucional</Text>
        <View style={styles.inputContainer}>
          <Ionicons
            name="mail-outline"
            size={18}
            color={colors.textSecondary}
          />
          <TextInput
            style={styles.textInput}
            placeholder="usuario@urp.edu.pe"
            placeholderTextColor={palette.neutral[400]}
            value={correo}
            onChangeText={setCorreo}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        {/* Campo: Contraseña */}
        <View style={styles.passwordLabelRow}>
          <Text style={styles.labelTitle}>Contraseña</Text>
          <Pressable
            onPress={() =>
              Alert.alert(
                "Recuperar Clave",
                "Enlace de recuperación enviado a tu correo.",
              )
            }
          >
            <Text style={styles.forgotPasswordText}>¿Olvidaste tu clave?</Text>
          </Pressable>
        </View>
        <View style={styles.inputContainer}>
          <Ionicons
            name="lock-closed-outline"
            size={18}
            color={colors.textSecondary}
          />
          <TextInput
            style={styles.textInput}
            placeholder="••••••••••••"
            placeholderTextColor={palette.neutral[400]}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
          />
          <Pressable onPress={() => setShowPassword(!showPassword)}>
            <Ionicons
              name={showPassword ? "eye-off-outline" : "eye-outline"}
              size={18}
              color={colors.textSecondary}
            />
          </Pressable>
        </View>

        {/* Botón Principal: Iniciar Sesión */}
        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressed,
            cargando && styles.buttonDisabled,
          ]}
          onPress={handleLogin}
          disabled={cargando}
        >
          <Text style={styles.primaryButtonText}>
            {cargando ? "Iniciando..." : "Iniciar Sesión"}
          </Text>
          <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
        </Pressable>

        {/* Tag de Acceso Verificado */}
        <View style={styles.verifiedCard}>
          <Ionicons
            name="shield-checkmark-outline"
            size={16}
            color={colors.primary}
          />
          <Text style={styles.verifiedText}>
            Acceso verificado para estudiantes URP · Lima
          </Text>
        </View>

        {/* Enlace a Registro */}
        <View style={styles.footerRow}>
          <Text style={styles.footerText}>¿No tienes cuenta?</Text>
          <Pressable onPress={() => navigation.navigate("Registro")}>
            <Text style={styles.linkText}>Regístrate</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  container: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    alignItems: "stretch",
  },
  headerSection: {
    alignItems: "center",
    marginBottom: 24,
  },
  appIconBox: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  welcomeTitle: {
    fontSize: fontSize.md,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 6,
  },
  welcomeSub: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    textAlign: "center",
    paddingHorizontal: 20,
    lineHeight: 18,
  },
  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: colors.surface,
    height: 48,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 20,
  },
  googleButtonText: {
    fontSize: fontSize.xs,
    fontWeight: "700",
    color: colors.text,
  },
  pressed: { opacity: 0.85 },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: {
    fontSize: 10,
    fontWeight: "600",
    color: colors.textSecondary,
    marginHorizontal: 10,
  },
  labelTitle: {
    fontSize: fontSize.xs,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
  },
  passwordLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
  },
  forgotPasswordText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.primary,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: palette.neutral[50],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    height: 48,
    gap: 10,
    marginBottom: 6,
  },
  textInput: {
    flex: 1,
    fontSize: fontSize.xs,
    color: colors.text,
  },
  primaryButton: {
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 9999,
    marginTop: 20,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  buttonDisabled: { opacity: 0.6 },
  primaryButtonText: {
    fontSize: fontSize.xs,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  verifiedCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: palette.neutral[50],
    padding: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 20,
  },
  verifiedText: {
    flex: 1,
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: "600",
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginTop: 32,
  },
  footerText: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  linkText: {
    fontSize: fontSize.xs,
    fontWeight: "700",
    color: colors.primary,
  },
});
