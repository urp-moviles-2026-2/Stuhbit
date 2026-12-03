// src/screens/SettingsScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  Pressable,
  Alert,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius, spacing, fontSize } from "../theme";
import { SecondaryHeader } from "../components/organisms/SecondaryHeader";

export default function SettingsScreen() {
  const [notifications, setNotifications] = useState(true);
  const [syncCalendar, setSyncCalendar] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const handleClearCache = () => {
    Alert.alert(
      "Limpiar Cache Local",
      "¿Deseas eliminar los datos temporales guardados en AsyncStorage?",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Limpiar", style: "destructive", onPress: () => {} },
      ],
    );
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" translucent backgroundColor="transparent" />
      <SecondaryHeader title="Ajustes del Sistema" />

      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.headerTitle}>Ajustes y Preferencias</Text>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Notificaciones</Text>
          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Recordatorios de Bloques</Text>
              <Text style={styles.rowSub}>
                Notificar 15 min antes de cada clase
              </Text>
            </View>
            <Switch value={notifications} onValueChange={setNotifications} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Sincronización</Text>
          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Google / Outlook Calendar</Text>
              <Text style={styles.rowSub}>
                Sincronizar eventos académicos automáticamente
              </Text>
            </View>
            <Switch value={syncCalendar} onValueChange={setSyncCalendar} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Apariencia</Text>
          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Modo Oscuro</Text>
              <Text style={styles.rowSub}>
                Cambiar paleta visual para estudio nocturno
              </Text>
            </View>
            <Switch value={darkMode} onValueChange={setDarkMode} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Almacenamiento y Datos</Text>
          <Pressable style={styles.actionRow} onPress={handleClearCache}>
            <Ionicons name="trash-outline" size={20} color={colors.danger} />
            <Text style={[styles.actionText, { color: colors.danger }]}>
              Limpiar Caché y Almacenamiento Local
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
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: 40,
  },
  headerTitle: {
    fontSize: fontSize.xl,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 20,
  },
  section: { marginBottom: 24 },
  sectionHeader: {
    fontSize: fontSize.xs,
    fontWeight: "700",
    color: colors.textSecondary,
    textTransform: "uppercase",
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 8,
  },
  rowText: { flex: 1, paddingRight: 10 },
  rowTitle: { fontSize: fontSize.xs, fontWeight: "700", color: colors.text },
  rowSub: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#FEF2F2",
    padding: 16,
    borderRadius: radius.md,
  },
  actionText: { fontSize: fontSize.xs, fontWeight: "700" },
});
