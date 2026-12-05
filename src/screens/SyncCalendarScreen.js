// src/screens/SyncCalendarScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import * as DocumentPicker from "expo-document-picker";

import { useSesion } from "../context/SesionContext.js";
import {
  parsearArchivoICS,
  obtenerEventosGoogleCalendar,
  guardarEventosEnSupabase,
} from "../services/calendarSyncService.js";
import {
  obtenerGoogleProviderToken,
  iniciarSesionConGoogle,
} from "../services/auth.js";
import { colors, palette, spacing, fontSize, radius } from "../theme";
import { ScreenLayout } from "../components/templates/ScreenLayout.js";

export default function SyncCalendarScreen() {
  const navigation = useNavigation();
  const { usuario } = useSesion();
  const [loading, setLoading] = useState(false);

  const handleSincronizarGoogleConSupabase = async () => {
    if (__DEV__) console.log("👆 PRESSABLE GOOGLE PULSADO");
    setLoading(true);
    try {
      // 1. Intentar obtener el token guardado en sesión
      let token = await obtenerGoogleProviderToken();

      // 2. Si no existe, invocar OAuth de Google y usar el token retornado directamente
      if (!token) {
        if (__DEV__)
          console.log(
            "No se encontró provider_token activo. Iniciando Google OAuth...",
          );
        const authRes = await iniciarSesionConGoogle();

        // Capturar el providerToken retornado por la respuesta de auth
        token = authRes?.providerToken || (await obtenerGoogleProviderToken());

        if (!token) {
          console.warn(
            "⚠️ No se pudo obtener el providerToken de Google tras el OAuth.",
          );
          setLoading(false);
          return;
        }
      }

      if (__DEV__)
        console.log(
          "🔍 [Google API] Iniciando consulta de asignaturas con Token de Google...",
        );

      // 3. Consultar las asignaturas a la API de Google
      const eventosGoogle = await obtenerEventosGoogleCalendar(token);

      if (!eventosGoogle || eventosGoogle.length === 0) {
        Alert.alert(
          "Información",
          "No se encontraron asignaturas en los próximos 30 días en tu Google Calendar.",
        );
        return;
      }

      // 4. Guardar asignaturas únicas en Supabase (tabla courses)
      const asignaturasGuardadas = await guardarEventosEnSupabase(
        eventosGoogle,
        usuario?.id,
      );

      Alert.alert(
        "¡Sincronización Exitosa!",
        `Se registraron ${asignaturasGuardadas.length} asignaturas únicas en Supabase.`,
        [{ text: "Continuar", onPress: () => navigation.goBack() }],
      );
    } catch (err) {
      console.error("Error en la sincronización:", err);
      Alert.alert(
        "Error",
        err.message || "No se pudo sincronizar con Google Calendar.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSeleccionarArchivoICS = async () => {
    setLoading(true);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["text/calendar", "application/ics", "text/plain", "*/*"],
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        setLoading(false);
        return;
      }

      const fileUri = result.assets[0].uri;
      const eventosICS = await parsearArchivoICS(fileUri);

      if (!eventosICS || eventosICS.length === 0) {
        Alert.alert(
          "Aviso",
          "El archivo .ics no contiene asignaturas válidas.",
        );
        return;
      }

      const asignaturasGuardadas = await guardarEventosEnSupabase(
        eventosICS,
        usuario?.id,
      );

      Alert.alert(
        "¡Éxito!",
        `Se registraron ${asignaturasGuardadas.length} asignaturas desde el archivo .ics.`,
        [{ text: "Continuar", onPress: () => navigation.goBack() }],
      );
    } catch (err) {
      Alert.alert(
        "Error al importar",
        err.message || "No se pudo leer el archivo .ics.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenLayout scrollable={true}>
      <View style={styles.container}>
        <Text style={styles.title}>Sincronizar Calendario Académico</Text>
        <Text style={styles.subtitle}>
          Selecciona una fuente real para importar tus asignaturas directamente
          a la base de datos en Supabase.
        </Text>

        <Pressable
          style={({ pressed }) => [
            styles.optionCard,
            pressed && styles.cardPressed,
          ]}
          onPress={handleSeleccionarArchivoICS}
          disabled={loading}
        >
          <View style={styles.iconCircle}>
            <Ionicons
              name="document-text-outline"
              size={24}
              color={colors.primary}
            />
          </View>
          <View style={styles.optionContent}>
            <Text style={styles.optionTitle}>
              Cargar Archivo .ics / iCal Real
            </Text>
            <Text style={styles.optionDesc}>
              Abre el explorador de archivos para importar tus cursos (.ics).
            </Text>
          </View>
          {loading ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <Ionicons
              name="cloud-upload-outline"
              size={20}
              color={colors.primary}
            />
          )}
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.optionCard,
            pressed && styles.cardPressed,
          ]}
          onPress={handleSincronizarGoogleConSupabase}
          disabled={loading}
        >
          <View style={[styles.iconCircle, { backgroundColor: "#EEF2FF" }]}>
            <Ionicons name="logo-google" size={22} color="#4285F4" />
          </View>
          <View style={styles.optionContent}>
            <Text style={styles.optionTitle}>
              Google Calendar (Vía Supabase)
            </Text>
            <Text style={styles.optionDesc}>
              Obtén tus asignaturas desde los eventos de tu cuenta
              institucional.
            </Text>
          </View>
          {loading ? (
            <ActivityIndicator color="#4285F4" />
          ) : (
            <Ionicons
              name="chevron-forward"
              size={20}
              color={palette?.neutral?.[500] || "#64748B"}
            />
          )}
        </Pressable>
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.sm ?? 12,
    gap: 12,
  },
  title: {
    fontSize: fontSize.lg ?? 20,
    fontWeight: "800",
    color: colors.text,
  },
  subtitle: {
    fontSize: fontSize.xs ?? 13,
    color: colors.textSecondary,
    lineHeight: 18,
    marginBottom: 8,
  },
  optionCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg ?? 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  cardPressed: {
    opacity: 0.85,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: palette?.primary?.[50] || "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: fontSize.xs ?? 14,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 2,
  },
  optionDesc: {
    fontSize: 11,
    color: colors.textSecondary,
  },
});
