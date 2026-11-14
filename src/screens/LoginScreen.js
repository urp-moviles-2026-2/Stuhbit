import React, { useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import FormField from "../components/FormField.js";
import { Button } from "../components/atoms/Button.js";
import { Card } from "../components/molecules/Card.js";
import { AlertModal } from "../components/organisms/AlertModal.js";
import { loginSchema, loginVacio } from "../schemas/loginSchema.js";
import { useSesion } from "../context/SesionContext.js";
import { colors, palette, spacing, radius } from "../theme";

// Aviso que muestra el modal si el inicio de sesión falla
const AVISO_ERROR = {
  tone: "danger",
  title: "No pudimos iniciar sesión",
  message: "Revisa tus datos e inténtalo de nuevo.",
};

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { iniciarSesion } = useSesion();
  const passwordRef = useRef(null);

  const [mostrarPassword, setMostrarPassword] = useState(false);

  const [avisoVisible, setAvisoVisible] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: loginVacio,
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  const onSubmit = async (datos) => {
    try {
      // Simula la llamada al servidor (la autenticación real llega en la S12)
      await new Promise((resolve) => setTimeout(resolve, 600));
      reset();
      iniciarSesion({
        correo: datos.correo,
        nombre: datos.correo.split("@")[0],
      });
    } catch (error) {
      setAvisoVisible(true);
    }
  };

  // Botón del ojo: cambia el ícono según si la contraseña está visible
  const botonOjo = (
    <Pressable
      onPress={() => setMostrarPassword((prev) => !prev)}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={
        mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"
      }
    >
      <Ionicons
        name={mostrarPassword ? "eye-off-outline" : "eye-outline"}
        size={20}
        color={colors.textSecondary}
      />
    </Pressable>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + spacing.lg,
            paddingBottom: insets.bottom + spacing.lg,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {/* Marca */}
          <View style={styles.header}>
            <View style={styles.brandRow}>
              <View style={styles.logo}>
                <Ionicons name="book" size={26} color={palette.white} />
              </View>
              <Text style={styles.brandName}>Stuhbit</Text>
            </View>

            <View style={styles.pill}>
              <Ionicons
                name="calendar-outline"
                size={12}
                color={colors.primary}
              />
              <Text style={styles.pillText}>Tu gestor inteligente de horarios</Text>
            </View>

            <Text style={styles.titulo}>Bienvenido de nuevo</Text>
            <Text style={styles.subtitulo}>
              Inicia sesión para sincronizar tus materias, rachas de estudio y
              hábitos diarios.
            </Text>
          </View>

          {/* Formulario */}
          <Card variant="elevated" style={styles.card}>
            <FormField
              control={control}
              name="correo"
              label="Correo electrónico"
              placeholder="usuario@urp.edu.pe"
              placeholderTextColor={colors.textPlaceholder}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
            />

            <FormField
              ref={passwordRef}
              control={control}
              name="password"
              label="Contraseña"
              placeholder="••••••••"
              placeholderTextColor={colors.textPlaceholder}
              secureTextEntry={!mostrarPassword}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="send"
              onSubmitEditing={handleSubmit(onSubmit)}
              rightElement={botonOjo}
            />

            {/* Sin función por ahora: la recuperación de cuenta no se implementa */}
            <Text style={styles.olvidoText}>¿Olvidaste tu contraseña?</Text>

            <Button
              title="Iniciar sesión"
              variant="primary"
              size="md"
              icon={
                <Ionicons name="arrow-forward" size={18} color={palette.white} />
              }
              iconPosition="right"
              onPress={handleSubmit(onSubmit)}
              disabled={isSubmitting}
              loading={isSubmitting}
            />

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>O CONTINÚA CON</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Solo diseño: el acceso con Google no se implementa en esta versión */}
            <Button
              title="Continuar con Google"
              variant="outline"
              size="md"
              icon={
                <Ionicons
                  name="logo-google"
                  size={18}
                  color={colors.textPlaceholder}
                />
              }
              disabled
              onPress={() => {}}
            />
          </Card>

          <Text style={styles.footer}>Stuhbit para estudiantes</Text>
        </View>
      </ScrollView>

      <AlertModal
        visible={avisoVisible}
        onClose={() => setAvisoVisible(false)}
        tone={AVISO_ERROR.tone}
        title={AVISO_ERROR.title}
        message={AVISO_ERROR.message}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  content: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    gap: spacing.md,
  },
  header: {
    alignItems: "center",
    gap: spacing.sm,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: radius.lg ?? 14,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
    color: colors.primary,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: palette.primary[50],
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  pillText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.primary,
  },
  titulo: {
    fontSize: 26,
    fontWeight: "800",
    color: colors.text,
    textAlign: "center",
    marginTop: spacing.xs,
  },
  subtitulo: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
    textAlign: "center",
  },
  card: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  olvidoText: {
    alignSelf: "flex-end",
    marginTop: spacing.sm,
    marginBottom: spacing.md,
    fontSize: 13,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginVertical: spacing.xs,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.divider,
  },
  dividerText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
    color: colors.textSecondary,
  },
  footer: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: "center",
  },
});