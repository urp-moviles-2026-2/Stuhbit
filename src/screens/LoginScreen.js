// src/screens/LoginScreen.js
import React, { useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { colors, palette, radius, spacing, fontSize } from "../theme";
import { useSesion } from "../context/SesionContext";
import { loginSchema, loginVacio } from "../schemas/loginSchema";
import FormField from "../components/FormField";
import KeyboardAvoid from "../components/KeyboardAvoid";
import AppLogo from "../components/AppLogo";
import {
  iniciarSesion as loginSupabase,
  iniciarSesionConGoogle,
  mensajeDeAuth,
} from "../services/auth";

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { iniciarSesion: setSesionContexto } = useSesion();
  const passwordRef = useRef(null);

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: loginVacio,
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  // Solo se ejecuta con datos que ya pasaron el esquema de Zod.
  const onSubmit = async ({ correo, password }) => {
    try {
      const usuario = await loginSupabase(correo, password);
      setSesionContexto(usuario);
    } catch (error) {
      Alert.alert("Error al iniciar sesión", mensajeDeAuth(error));
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await iniciarSesionConGoogle();
    } catch (error) {
      console.error("Error al iniciar sesión con Google:", error);
      Alert.alert(
        "Error de autenticación",
        error?.message || "No se pudo iniciar sesión con Google.",
      );
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="dark" translucent backgroundColor="transparent" />

      <KeyboardAvoid>
        <ScrollView
          contentContainerStyle={[
            styles.container,
            { paddingBottom: spacing.xl + insets.bottom },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.headerSection}>
            <AppLogo size={72} style={styles.appLogo} />
            <Text style={styles.welcomeTitle}>Bienvenido a Stuhbit</Text>
            <Text style={styles.welcomeSub}>
              Planifica tus bloques y enfócate sin distracciones
            </Text>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.googleButton,
              pressed && styles.pressed,
              isSubmitting && styles.buttonDisabled,
            ]}
            onPress={handleGoogleLogin}
            disabled={isSubmitting}
          >
            <Ionicons name="logo-google" size={20} color="#EA4335" />
            <Text style={styles.googleButtonText}>Continuar con Google</Text>
          </Pressable>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>o ingresa con tu correo</Text>
            <View style={styles.dividerLine} />
          </View>

          <FormField
            control={control}
            name="correo"
            label="Correo institucional"
            icon="mail-outline"
            placeholder="usuario@urp.edu.pe"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />

          <FormField
            ref={passwordRef}
            control={control}
            name="password"
            label="Contraseña"
            labelRight={
              <Pressable
                onPress={() =>
                  Alert.alert(
                    "Recuperar clave",
                    "Esta opción aún no está disponible en la app.",
                  )
                }
              >
                <Text style={styles.forgotPasswordText}>
                  ¿Olvidaste tu clave?
                </Text>
              </Pressable>
            }
            icon="lock-closed-outline"
            secureToggle
            placeholder="••••••••"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="current-password"
            returnKeyType="send"
            onSubmitEditing={handleSubmit(onSubmit)}
          />

          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.pressed,
              isSubmitting && styles.buttonDisabled,
            ]}
            onPress={handleSubmit(onSubmit)}
            disabled={isSubmitting}
          >
            <Text style={styles.primaryButtonText}>
              {isSubmitting ? "Iniciando..." : "Iniciar Sesión"}
            </Text>
            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
          </Pressable>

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

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>¿No tienes cuenta?</Text>
            <Pressable onPress={() => navigation.navigate("Registro")}>
              <Text style={styles.linkText}>Regístrate</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoid>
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
  appLogo: {
    marginBottom: 16,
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
