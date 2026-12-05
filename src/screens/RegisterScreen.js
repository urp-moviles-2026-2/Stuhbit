// src/screens/RegisterScreen.js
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
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { colors, palette, radius, spacing, fontSize } from "../theme";
import { SecondaryHeader } from "../components/organisms/SecondaryHeader";
import { useSesion } from "../context/SesionContext";
import { registroSchema, registroVacio } from "../schemas/registroSchema";
import FormField from "../components/FormField";
import KeyboardAvoid from "../components/KeyboardAvoid";
import { registrar, mensajeDeAuth } from "../services/auth";

export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { iniciarSesion } = useSesion();

  const correoRef = useRef(null);
  const claveRef = useRef(null);
  const confirmarRef = useRef(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(registroSchema),
    defaultValues: registroVacio,
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  const onSubmit = async ({ nombre, correo, clave }) => {
    try {
      const { usuario, requiereConfirmacion } = await registrar({
        nombre,
        correo,
        clave,
      });

      reset();

      if (requiereConfirmacion) {
        // El proyecto de Supabase exige confirmar el correo antes de entrar.
        Alert.alert(
          "Revisa tu correo",
          `Te enviamos un enlace de confirmación a ${correo}. Confírmalo y luego inicia sesión.`,
          [{ text: "Ir a iniciar sesión", onPress: () => navigation.goBack() }],
        );
        return;
      }

      // Con la confirmación desactivada Supabase ya abrió la sesión: el
      // listener del contexto cambia a "conSesion" y la app entra sola.
      iniciarSesion(usuario);
    } catch (error) {
      Alert.alert("No se pudo crear la cuenta", mensajeDeAuth(error));
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" translucent backgroundColor="transparent" />
      <SecondaryHeader title="Stuhbit" />

      <KeyboardAvoid>
        <ScrollView
          contentContainerStyle={[
            styles.container,
            { paddingBottom: spacing.xl + insets.bottom },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.badgePill}>
            <Ionicons name="school-outline" size={14} color={colors.primary} />
            <Text style={styles.badgeText}>Registro Académico</Text>
          </View>

          <Text style={styles.title}>Crear Cuenta</Text>
          <Text style={styles.subTitle}>
            Organiza tus cursos, bloques y sesiones Pomodoro
          </Text>

          <FormField
            control={control}
            name="nombre"
            label="Nombre completo"
            icon="person-outline"
            placeholder="Francisco Requena"
            autoCapitalize="words"
            autoComplete="name"
            returnKeyType="next"
            onSubmitEditing={() => correoRef.current?.focus()}
          />

          <FormField
            ref={correoRef}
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
            onSubmitEditing={() => claveRef.current?.focus()}
          />

          <FormField
            ref={claveRef}
            control={control}
            name="clave"
            label="Contraseña"
            icon="lock-closed-outline"
            secureToggle
            placeholder="Mínimo 6 caracteres y un número"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            returnKeyType="next"
            onSubmitEditing={() => confirmarRef.current?.focus()}
          />

          <FormField
            ref={confirmarRef}
            control={control}
            name="confirmarClave"
            label="Confirmar contraseña"
            icon="shield-checkmark-outline"
            secureToggle
            placeholder="Repite tu contraseña"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            returnKeyType="send"
            onSubmitEditing={handleSubmit(onSubmit)}
          />

          <Controller
            control={control}
            name="aceptaTerminos"
            render={({ field: { value, onChange }, fieldState: { error } }) => (
              <View>
                <Pressable
                  style={styles.checkboxRow}
                  onPress={() => onChange(!value)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: value }}
                >
                  <View
                    style={[styles.checkbox, value && styles.checkboxChecked]}
                  >
                    {value && (
                      <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                    )}
                  </View>
                  <Text style={styles.checkboxText}>
                    Acepto los{" "}
                    <Text style={styles.linkText}>Términos de Servicio</Text> y
                    la política de privacidad de Stuhbit.
                  </Text>
                </Pressable>
                {error?.message ? (
                  <Text style={styles.errorText} accessibilityRole="alert">
                    {error.message}
                  </Text>
                ) : null}
              </View>
            )}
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
              {isSubmitting ? "Creando cuenta..." : "Registrarse"}
            </Text>
            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
          </Pressable>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>¿Ya tienes cuenta?</Text>
            <Pressable onPress={() => navigation.goBack()}>
              <Text style={styles.linkText}>Inicia sesión</Text>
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
    paddingTop: spacing.md,
  },
  badgePill: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: palette.primary[50],
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.full,
    marginBottom: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.primary,
  },
  title: {
    fontSize: fontSize.md,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 4,
  },
  subTitle: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginBottom: 20,
  },

  labelTitle: {
    fontSize: fontSize.xs,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 6,
    marginTop: 10,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: palette.neutral[50],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    height: 46,
    gap: 10,
  },
  textInput: {
    flex: 1,
    fontSize: fontSize.xs,
    color: colors.text,
  },

  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 16,
    marginBottom: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkboxText: {
    flex: 1,
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 16,
  },

  primaryButton: {
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 9999,
    marginTop: 16,
  },
  buttonDisabled: { opacity: 0.6 },
  primaryButtonText: {
    fontSize: fontSize.xs,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  pressed: { opacity: 0.85 },
  errorText: {
    fontSize: fontSize.xs,
    color: colors.danger,
    marginBottom: 6,
  },

  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginTop: 24,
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
