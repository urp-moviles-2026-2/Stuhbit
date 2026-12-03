// src/screens/SyncCalendarScreen.js
import React, { useState, useLayoutEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

import { colors, palette, radius, spacing, fontSize } from "../theme";

export default function SyncCalendarScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  const [selectedService, setSelectedService] = useState("google"); // 'google' | 'outlook' | null
  const [icsUrl, setIcsUrl] = useState("");
  const [selectedFileName, setSelectedFileName] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);

  // Oculta el Bottom Tab Bar mientras esta pantalla está activa
  useLayoutEffect(() => {
    const parent = navigation.getParent();
    if (parent) {
      parent.setOptions({ tabBarStyle: { display: "none" } });
    }
    return () => {
      if (parent) {
        parent.setOptions({ tabBarStyle: undefined });
      }
    };
  }, [navigation]);

  const handleSelectFile = () => {
    // Simulación de selección de archivo local .ics
    setSelectedFileName("horario_academico_2026.ics");
  };

  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      Alert.alert(
        "¡Sincronización Exitosa!",
        "Tus clases y entregas se han importado correctamente a tu calendario.",
        [
          {
            text: "Ok",
            onPress: () => navigation.goBack(),
          },
        ],
      );
    }, 1200);
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingBottom: 100 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner Informativo Superior */}
        <View style={styles.infoBanner}>
          <View style={styles.infoIconBox}>
            <Ionicons name="sync" size={20} color="#FFFFFF" />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Importa tus clases y entregas</Text>
            <Text style={styles.infoSub}>
              Conecta tu cuenta universitaria o sube un archivo .ics para
              detectar cruces con tus bloques de estudio.
            </Text>
          </View>
        </View>

        {/* Sección: Conectar Cuenta */}
        <Text style={styles.sectionTitle}>Conectar cuenta</Text>

        {/* Opción Google Calendar */}
        <Pressable
          style={[
            styles.serviceCard,
            selectedService === "google" && styles.serviceCardSelected,
          ]}
          onPress={() => setSelectedService("google")}
        >
          <View style={styles.serviceIconContainer}>
            <Ionicons name="logo-google" size={22} color="#EA4335" />
          </View>
          <View style={styles.serviceContent}>
            <Text style={styles.serviceName}>Google Calendar</Text>
            <Text style={styles.serviceSub}>
              Sincronización bidireccional...
            </Text>
          </View>
          <View
            style={[
              styles.badgePill,
              selectedService === "google"
                ? styles.badgeSelected
                : styles.badgeConnect,
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                selectedService === "google"
                  ? styles.badgeTextSelected
                  : styles.badgeTextConnect,
              ]}
            >
              {selectedService === "google" ? "Seleccionado" : "Conectar"}
            </Text>
          </View>
        </Pressable>

        {/* Opción Microsoft Outlook */}
        <Pressable
          style={[
            styles.serviceCard,
            selectedService === "outlook" && styles.serviceCardSelected,
          ]}
          onPress={() => setSelectedService("outlook")}
        >
          <View style={styles.serviceIconContainer}>
            <Ionicons name="mail-outline" size={22} color="#0078D4" />
          </View>
          <View style={styles.serviceContent}>
            <Text style={styles.serviceName}>Microsoft Outlook</Text>
            <Text style={styles.serviceSub}>
              Cuenta institucional (.edu.pe)
            </Text>
          </View>
          <View
            style={[
              styles.badgePill,
              selectedService === "outlook"
                ? styles.badgeSelected
                : styles.badgeConnect,
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                selectedService === "outlook"
                  ? styles.badgeTextSelected
                  : styles.badgeTextConnect,
              ]}
            >
              {selectedService === "outlook" ? "Seleccionado" : "Conectar"}
            </Text>
          </View>
        </Pressable>

        {/* Divisor Visual */}
        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>
            O IMPORTA CON ENLACE / ARCHIVO .ICS
          </Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Card de Importación Manual */}
        <View style={styles.manualCard}>
          {/* Enlace de Suscripción */}
          <Text style={styles.labelTitle}>Enlace de suscripción (.ics)</Text>
          <View style={styles.inputContainer}>
            <Ionicons
              name="link-outline"
              size={18}
              color={colors.textSecondary}
            />
            <TextInput
              style={styles.textInput}
              placeholder="https://calendar.google.com/calendar/ical/"
              placeholderTextColor={palette.neutral[400]}
              value={icsUrl}
              onChangeText={setIcsUrl}
              autoCapitalize="none"
            />
          </View>
          <Text style={styles.inputSub}>
            Pega el enlace iCal de tu aula virtual o calendario universitario.
          </Text>

          {/* Subir Archivo Local */}
          <Text style={[styles.labelTitle, { marginTop: 18 }]}>
            Subir archivo local
          </Text>
          <Pressable style={styles.uploadDashedBox} onPress={handleSelectFile}>
            <View style={styles.uploadIconBox}>
              <Ionicons
                name="document-text-outline"
                size={22}
                color={colors.primary}
              />
            </View>
            <Text style={styles.uploadTitle}>
              {selectedFileName ? selectedFileName : "Seleccionar archivo .ics"}
            </Text>
            <Text style={styles.uploadSub}>
              {selectedFileName
                ? "Archivo listo para sincronizar"
                : "Formato estándar iCalendar · Máx. 5 MB"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Botón Inferior Fijo */}
      <View
        style={[
          styles.footerBar,
          { paddingBottom: Math.max(insets.bottom, 16) },
        ]}
      >
        <Pressable
          style={[styles.syncButton, isSyncing && styles.syncButtonDisabled]}
          onPress={handleSync}
          disabled={isSyncing}
        >
          <Ionicons name="sync" size={18} color="#FFFFFF" />
          <Text style={styles.syncButtonText}>
            {isSyncing ? "Sincronizando..." : "Sincronizar Calendario"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  container: { paddingHorizontal: spacing.md, paddingTop: spacing.md },

  infoBanner: {
    flexDirection: "row",
    backgroundColor: "#EEF2FF",
    padding: 16,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: "#E0E7FF",
    marginBottom: 20,
  },
  infoIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  infoContent: { flex: 1, marginLeft: 12 },
  infoTitle: {
    fontSize: fontSize.xs,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 4,
  },
  infoSub: { fontSize: 11, color: colors.textSecondary, lineHeight: 16 },

  sectionTitle: {
    fontSize: fontSize.xs,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 12,
  },

  serviceCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  serviceCardSelected: {
    borderColor: colors.primary,
    borderWidth: 1.5,
  },
  serviceIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: palette.neutral[100],
    alignItems: "center",
    justifyContent: "center",
  },
  serviceContent: { flex: 1, marginLeft: 12 },
  serviceName: { fontSize: fontSize.xs, fontWeight: "700", color: colors.text },
  serviceSub: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },

  badgePill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  badgeSelected: { backgroundColor: palette.primary[50] },
  badgeConnect: { backgroundColor: palette.neutral[100] },
  badgeText: { fontSize: 11, fontWeight: "700" },
  badgeTextSelected: { color: colors.primary },
  badgeTextConnect: { color: colors.textSecondary },

  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 18,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: {
    fontSize: 10,
    fontWeight: "700",
    color: colors.textSecondary,
    marginHorizontal: 10,
  },

  manualCard: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  labelTitle: {
    fontSize: fontSize.xs,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: palette.neutral[50],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  textInput: { flex: 1, fontSize: fontSize.xs, color: colors.text },
  inputSub: { fontSize: 11, color: colors.textSecondary, marginTop: 6 },

  uploadDashedBox: {
    borderWidth: 1.5,
    borderColor: palette.primary[200] || "#C7D2FE",
    borderStyle: "dashed",
    borderRadius: radius.lg,
    backgroundColor: palette.primary[50] || "#F5F3FF",
    paddingVertical: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  uploadIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  uploadTitle: { fontSize: fontSize.xs, fontWeight: "700", color: colors.text },
  uploadSub: { fontSize: 10, color: colors.textSecondary, marginTop: 4 },

  footerBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingTop: 12,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  syncButton: {
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 9999,
  },
  syncButtonDisabled: { opacity: 0.7 },
  syncButtonText: {
    fontSize: fontSize.xs,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
