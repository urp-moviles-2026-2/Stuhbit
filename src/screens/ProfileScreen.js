// src/screens/ProfileScreen.js
import React, { useState, useLayoutEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Switch,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";

import { colors, palette, radius, spacing, fontSize } from "../theme";
import { useSesion } from "../context/SesionContext";
import { selectAllBlocks } from "../store/scheduleSlice";
import { SecondaryHeader } from "../components/organisms/SecondaryHeader";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { usuario } = useSesion();
  const blocks = useSelector(selectAllBlocks);

  const [alertsEnabled, setAlertsEnabled] = useState(true);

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

  const totalBlocks = blocks.length > 0 ? blocks.length : 22;
  const completedBlocks =
    blocks.length > 0
      ? blocks.filter((b) => b.status === "completado").length
      : 18;

  const nombreUsuario = usuario?.nombre || "Francisco Requena";
  const correoUsuario = usuario?.correo || "francisco.requena@urp.edu.pe";
  const iniciales = nombreUsuario
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <SecondaryHeader title="Mi Perfil y Ajustes" />

      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingBottom: spacing.xl + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.sectionTitle}>Mi Perfil</Text>
            <Text style={styles.sectionSub}>
              Cuenta Académica Institucional
            </Text>
          </View>
        </View>

        {/* Card de Perfil */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{iniciales}</Text>
            </View>
            <View style={styles.degreeBadge}>
              <Ionicons name="school" size={12} color="#FFFFFF" />
            </View>
          </View>

          <Text style={styles.userName}>{nombreUsuario}</Text>
          <Text style={styles.userEmail}>{correoUsuario}</Text>
          <Text style={styles.userCareer}>
            Ingeniería Informática <Text style={styles.dotSeparator}>•</Text>{" "}
            <Text style={styles.cycleText}>Ciclo 8</Text>
          </Text>

          <View style={styles.pillsRow}>
            <View style={styles.semesterPill}>
              <View style={styles.blueDot} />
              <Text style={styles.semesterText}>Semestre 2026–2</Text>
            </View>
            <View style={styles.streakPill}>
              <Ionicons name="flame" size={14} color="#D97706" />
              <Text style={styles.streakText}>Racha: 5 días</Text>
            </View>
          </View>
        </View>

        {/* Métricas */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={[styles.statIconBox, { backgroundColor: "#EEF2FF" }]}>
              <Ionicons name="time-outline" size={18} color={colors.primary} />
            </View>
            <Text style={styles.statValue}>142h</Text>
            <Text style={styles.statLabel}>Estudiadas</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconBox, { backgroundColor: "#ECFDF5" }]}>
              <Ionicons
                name="checkmark-circle-outline"
                size={18}
                color="#059669"
              />
            </View>
            <Text style={styles.statValue}>{completedBlocks}</Text>
            <Text style={styles.statLabel}>Completados</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconBox, { backgroundColor: "#EEF2FF" }]}>
              <Ionicons name="grid-outline" size={18} color={colors.primary} />
            </View>
            <Text style={styles.statValue}>{totalBlocks}</Text>
            <Text style={styles.statLabel}>Bloques Total</Text>
          </View>
        </View>

        {/* Progreso del Semestre */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.cardHeaderTitle}>PROGRESO DEL SEMESTRE</Text>
            <Text style={styles.progressPercentText}>50%</Text>
          </View>

          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: "50%" }]} />
          </View>

          <View style={styles.progressSubRow}>
            <Ionicons
              name="calendar-outline"
              size={14}
              color={colors.primary}
            />
            <Text style={styles.progressSubTitle}>Semana 8 de 16</Text>
            <Text style={styles.progressRightSub}>Mita de período</Text>
          </View>

          <Text style={styles.progressFootnote}>
            Quedan 8 semanas para el cierre de evaluaciones finales. Ritmo de
            estudio constante.
          </Text>
        </View>

        {/* Ajustes de la Aplicación */}
        <Text style={styles.groupHeaderTitle}>AJUSTES DE LA APLICACIÓN</Text>

        <View style={styles.settingsGroup}>
          <Pressable
            style={styles.settingItem}
            onPress={() => navigation.navigate("Settings")}
          >
            <View
              style={[styles.settingIconBox, { backgroundColor: "#EEF2FF" }]}
            >
              <Ionicons
                name="options-outline"
                size={18}
                color={colors.primary}
              />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Ajustes del Sistema</Text>
              <Text style={styles.settingSub}>
                Zona horaria, sincronización de calendario
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={palette.neutral[400]}
            />
          </Pressable>

          <View style={styles.settingDivider} />

          <View style={styles.settingItem}>
            <View
              style={[styles.settingIconBox, { backgroundColor: "#EEF2FF" }]}
            >
              <Ionicons
                name="notifications-outline"
                size={18}
                color={colors.primary}
              />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>
                Alertas de bloques de estudio
              </Text>
              <Text style={styles.settingSub}>
                Notificaciones y recordatorios Pom...
              </Text>
            </View>
            <Switch
              value={alertsEnabled}
              onValueChange={setAlertsEnabled}
              trackColor={{ false: palette.neutral[300], true: "#99F6E4" }}
              thumbColor={alertsEnabled ? "#0D9488" : "#FFFFFF"}
            />
          </View>

          <View style={styles.settingDivider} />

          <Pressable style={styles.settingItem} onPress={() => {}}>
            <View
              style={[styles.settingIconBox, { backgroundColor: "#FEF3C7" }]}
            >
              <Ionicons name="sunny-outline" size={18} color="#D97706" />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Tema Visual</Text>
              <Text style={styles.settingSub}>
                Modo Claro / Adaptativo con el ...
              </Text>
            </View>
            <View style={styles.claroChip}>
              <Text style={styles.claroChipText}>Claro</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={palette.neutral[400]}
            />
          </Pressable>
        </View>

        {/* Card de Feedback */}
        <View style={styles.feedbackCard}>
          <View style={styles.feedbackHeader}>
            <View style={styles.feedbackIconBox}>
              <Ionicons
                name="chatbubble-ellipses-outline"
                size={20}
                color={colors.primary}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.feedbackTitle}>
                ¿Tienes sugerencias o un error?
              </Text>
              <Text style={styles.feedbackSub}>
                Ayúdanos a mejorar Stuhbit para toda la comunidad universitaria
                compartiendo tus ideas de flujo de estudio.
              </Text>
            </View>
          </View>

          <Pressable
            style={styles.feedbackBtn}
            onPress={() => navigation.navigate("ContactoFeedback")}
          >
            <Text style={styles.feedbackBtnText}>Enviar Feedback</Text>
            <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
          </Pressable>
        </View>

        {/* Footer de Versión */}
        <View style={styles.versionFooter}>
          <Text style={styles.versionText}>
            Stuhbit Mobile v2.4.0 (Build 82)
          </Text>
          <Text style={styles.dedicationText}>
            Hecho con dedicación para estudiantes universitarios
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  container: { paddingHorizontal: spacing.md, paddingTop: spacing.md },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSize.md,
    fontWeight: "800",
    color: colors.text,
  },
  sectionSub: { fontSize: 11, color: colors.textSecondary },

  profileCard: {
    backgroundColor: colors.surface,
    padding: 20,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    marginBottom: 14,
  },
  avatarContainer: { position: "relative", marginBottom: 12 },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: fontSize.md, fontWeight: "800", color: "#FFFFFF" },
  degreeBadge: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#059669",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.surface,
  },

  userName: { fontSize: fontSize.md, fontWeight: "800", color: colors.text },
  userEmail: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  userCareer: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginTop: 4,
  },
  dotSeparator: { color: colors.border },
  cycleText: { fontWeight: "700", color: colors.primary },

  pillsRow: { flexDirection: "row", gap: 8, marginTop: 14 },
  semesterPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  blueDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  semesterText: { fontSize: 11, fontWeight: "700", color: colors.primary },

  streakPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  streakText: { fontSize: 11, fontWeight: "700", color: "#B45309" },

  statsRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    padding: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
  },
  statIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  statValue: { fontSize: fontSize.sm, fontWeight: "800", color: colors.text },
  statLabel: { fontSize: 10, color: colors.textSecondary, marginTop: 2 },

  progressCard: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 20,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  cardHeaderTitle: {
    fontSize: 10,
    fontWeight: "800",
    color: colors.textSecondary,
  },
  progressPercentText: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.primary,
  },

  progressBarBg: {
    height: 6,
    backgroundColor: palette.neutral[100],
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: 10,
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: "#06B6D4",
    borderRadius: 3,
  },

  progressSubRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  progressSubTitle: { fontSize: 11, fontWeight: "700", color: colors.text },
  progressRightSub: {
    fontSize: 11,
    color: colors.textSecondary,
    marginLeft: "auto",
  },
  progressFootnote: {
    fontSize: 10,
    color: colors.textSecondary,
    lineHeight: 15,
  },

  groupHeaderTitle: {
    fontSize: 10,
    fontWeight: "800",
    color: colors.textSecondary,
    marginBottom: 10,
  },

  settingsGroup: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 4,
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  settingIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  settingContent: { flex: 1, marginLeft: 12 },
  settingTitle: {
    fontSize: fontSize.xs,
    fontWeight: "700",
    color: colors.text,
  },
  settingSub: { fontSize: 10, color: colors.textSecondary, marginTop: 2 },
  settingDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: 14,
  },

  claroChip: {
    backgroundColor: palette.neutral[100],
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    marginRight: 6,
  },
  claroChipText: {
    fontSize: 10,
    fontWeight: "700",
    color: colors.textSecondary,
  },

  feedbackCard: {
    backgroundColor: "#F0F5FF",
    padding: 16,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: "#D6E4FF",
    marginBottom: 16,
  },
  feedbackHeader: { flexDirection: "row", gap: 12, marginBottom: 14 },
  feedbackIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  feedbackTitle: {
    fontSize: fontSize.xs,
    fontWeight: "800",
    color: colors.text,
  },
  feedbackSub: {
    fontSize: 10,
    color: colors.textSecondary,
    marginTop: 4,
    lineHeight: 15,
  },

  feedbackBtn: {
    height: 42,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 9999,
  },
  feedbackBtnText: {
    fontSize: fontSize.xs,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  versionFooter: { alignItems: "center", gap: 4, marginTop: 8 },
  versionText: { fontSize: 10, fontWeight: "700", color: colors.textSecondary },
  dedicationText: { fontSize: 10, color: colors.textSecondary },
});
