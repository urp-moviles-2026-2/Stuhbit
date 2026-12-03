// src/screens/RegisterScreen.js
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
import { SecondaryHeader } from "../components/organisms/SecondaryHeader";
import { useSesion } from "../context/SesionContext";

export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { iniciarSesion } = useSesion();

  const [nombre, setNombre] = useState("Francisco Requena");
  const [correo, setCorreo] = useState("francisco.requena@urp.edu.pe");
  const [password, setPassword] = useState("••••••••••••");
  const [confirmPassword, setConfirmPassword] = useState("••••••••••••");
  const [showPassword, setShowPassword] = useState(false);
  const [aceptaTerminos, setAceptaTerminos] = useState(true);
  const [cargando, setCargando] = useState(false);

  const handleRegister = () => {
    if (!nombre.trim() || !correo.trim() || !password.trim()) {
      Alert.alert("Campos requeridos", "Por favor completa todos los campos.");
      return;
    }
    if (!aceptaTerminos) {
      Alert.alert(
        "Términos y Condiciones",
        "Debes aceptar los términos de servicio para continuar.",
      );
      return;
    }

    setCargando(true);
    setTimeout(() => {
      setCargando(false);
      Alert.alert("¡Registro Exitoso!", "Tu cuenta académica ha sido creada.", [
        {
          text: "Ingresar",
          onPress: () => {
            if (iniciarSesion) {
              iniciarSesion({ nombre, correo });
            }
          },
        },
      ]);
    }, 600);
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" translucent backgroundColor="transparent" />
      <SecondaryHeader title="Stuhbit" />

      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingBottom: spacing.xl + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Badge superior */}
        <View style={styles.badgePill}>
          <Ionicons name="school-outline" size={14} color={colors.primary} />
          <Text style={styles.badgeText}>Registro Académico</Text>
        </View>

        {/* Título de la pantalla */}
        <Text style={styles.title}>Crear Cuenta</Text>
        <Text style={styles.subTitle}>
          Organiza tus cursos, bloques y sesiones Pomodoro
        </Text>

        {/* Campo: Nombre completo */}
        <Text style={styles.labelTitle}>Nombre completo</Text>
        <View style={styles.inputContainer}>
          <Ionicons
            name="person-outline"
            size={18}
            color={colors.textSecondary}
          />
          <TextInput
            style={styles.textInput}
            placeholder="Francisco Requena"
            placeholderTextColor={palette.neutral[400]}
            value={nombre}
            onChangeText={setNombre}
          />
        </View>

        {/* Campo: Correo institucional */}
        <Text style={styles.labelTitle}>Correo institucional</Text>
        <View style={styles.inputContainer}>
          <Ionicons
            name="mail-outline"
            size={18}
            color={colors.textSecondary}
          />
          <TextInput
            style={styles.textInput}
            placeholder="francisco.requena@urp.edu.pe"
            placeholderTextColor={palette.neutral[400]}
            value={correo}
            onChangeText={setCorreo}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        {/* Campo: Contraseña */}
        <Text style={styles.labelTitle}>Contraseña</Text>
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

        {/* Campo: Confirmar contraseña */}
        <Text style={styles.labelTitle}>Confirmar contraseña</Text>
        <View style={styles.inputContainer}>
          <Ionicons
            name="shield-checkmark-outline"
            size={18}
            color={colors.textSecondary}
          />
          <TextInput
            style={styles.textInput}
            placeholder="••••••••••••"
            placeholderTextColor={palette.neutral[400]}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showPassword}
          />
        </View>

        {/* Checkbox Términos */}
        <Pressable
          style={styles.checkboxRow}
          onPress={() => setAceptaTerminos(!aceptaTerminos)}
        >
          <View
            style={[styles.checkbox, aceptaTerminos && styles.checkboxChecked]}
          >
            {aceptaTerminos && (
              <Ionicons name="checkmark" size={12} color="#FFFFFF" />
            )}
          </View>
          <Text style={styles.checkboxText}>
            Acepto los <Text style={styles.linkText}>Términos de Servicio</Text>{" "}
            y la política de privacidad de Stuhbit.
          </Text>
        </Pressable>

        {/* Botón Registrarse */}
        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressed,
            cargando && styles.buttonDisabled,
          ]}
          onPress={handleRegister}
          disabled={cargando}
        >
          <Text style={styles.primaryButtonText}>
            {cargando ? "Registrando..." : "Registrarse"}
          </Text>
          <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
        </Pressable>

        {/* Footer para volver al login */}
        <View style={styles.footerRow}>
          <Text style={styles.footerText}>¿Ya tienes cuenta?</Text>
          <Pressable onPress={() => navigation.goBack()}>
            <Text style={styles.linkText}>
              ¡Ya tengo cuenta! Iniciar sesión
            </Text>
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
