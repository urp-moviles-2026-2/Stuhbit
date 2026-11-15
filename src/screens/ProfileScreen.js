import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Switch } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { colors, palette, spacing, typography } from "../theme";
import { ScreenLayout } from "../components/templates/ScreenLayout.js";
import { Card } from "../components/molecules/Card.js";
import { ProgressBar } from "../components/atoms/ProgressBar.js";
import {
  selectPendingBlocksCount,
  selectCompletedBlocksCount,
} from "../store/scheduleSlice.js";
import { useSesion } from "../context/SesionContext.js";

export default function ProfileScreen() {
  const navigation = useNavigation();

  // --- Redux y sesión (LAB-04) ---
  const pendientes = useSelector(selectPendingBlocksCount);
  const completados = useSelector(selectCompletedBlocksCount);
  const { usuario, cerrarSesion } = useSesion();

  const [alertasActivas, setAlertasActivas] = useState(true);

  const nombre = usuario?.nombre || "Sofía Mendoza";
  const iniciales = nombre
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  const STATS = [
    {
      id: "pending",
      label: "Pendientes",
      value: pendientes.toString(),
      icon: "clipboard-outline",
      iconColor: "#D97706",
      iconBg: "#FEF3C7",
      valueColor: "#0F172A",
    },
    {
      id: "completed",
      label: "Completados",
      value: completados.toString(),
      icon: "checkmark-circle-outline",
      iconColor: "#059669",
      iconBg: "#D1FAE5",
      valueColor: "#059669",
    },
    {
      id: "total",
      label: "Bloques Total",
      value: (pendientes + completados).toString(),
      icon: "grid-outline",
      iconColor: "#3D32D1",
      iconBg: "#EDE9FE",
      valueColor: "#0F172A",
    },
  ];

  return (
    <ScreenLayout
      header={
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="Volver"
          >
            <Ionicons
              name="arrow-back"
              size={22}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
          <Text style={styles.topTitle}>Perfil Y Ajustes</Text>
          <View style={styles.topAvatar}>
            <Ionicons name="person-outline" size={18} color={palette.white} />
          </View>
        </View>
      }
    >
      <View style={styles.screenContent}>
        {/* Encabezado "Mi Perfil" + botón circular de salida rápida */}
        <View style={styles.titleRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.pageTitle}>Mi Perfil</Text>
            <Text style={styles.pageSubtitle}>
              Cuenta Académica Institucional
            </Text>
          </View>
          <TouchableOpacity
            style={styles.logoutIconBtn}
            onPress={cerrarSesion}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Cerrar sesión"
          >
            <Ionicons name="log-out-outline" size={20} color="#D6455D" />
          </TouchableOpacity>
        </View>

        {/* Tarjeta principal del estudiante */}
        <Card variant="elevated" style={styles.profileCard}>
          <View style={styles.avatarWrap}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{iniciales}</Text>
            </View>
            <View style={styles.avatarBadge}>
              <Ionicons name="school" size={13} color={palette.white} />
            </View>
          </View>

          <Text style={styles.name}>{nombre}</Text>
          <Text style={styles.career}>
            Ingeniería Informática <Text style={styles.dot}>•</Text>{" "}
            <Text style={styles.cycle}>Ciclo 8</Text>
          </Text>

          <View style={styles.profileBadges}>
            <View style={[styles.pillBadge, { backgroundColor: "#E5E4FC" }]}>
              <View style={styles.statusDot} />
              <Text style={[styles.pillBadgeText, { color: "#3D32D1" }]}>
                Semestre 2026-2
              </Text>
            </View>

            <View style={[styles.pillBadge, { backgroundColor: "#FDE8D0" }]}>
              <Text style={styles.flameIcon}>🔥</Text>
              <Text style={[styles.pillBadgeText, { color: "#6B3410" }]}>
                Racha: 5 días
              </Text>
            </View>
          </View>
        </Card>

        {/* Estadísticas (Redux) - Compactas */}
        <View style={styles.statsRow}>
          {STATS.map((stat) => (
            <View key={stat.id} style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: stat.iconBg }]}>
                <Ionicons name={stat.icon} size={16} color={stat.iconColor} />
              </View>

              <Text style={[styles.statValue, { color: stat.valueColor }]}>
                {stat.value}
              </Text>

              <Text
                style={styles.statLabel}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {stat.label}
              </Text>
            </View>
          ))}
        </View>

        {/* Progreso del semestre */}
        <Card variant="elevated" style={styles.sectionCard}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardLabel}>PROGRESO DEL SEMESTRE</Text>
            <Text style={styles.percentText}>50%</Text>
          </View>

          <ProgressBar
            progress={0.5}
            color="#3D32D1"
            height={8}
            style={{ marginVertical: 14 }}
          />

          <View style={[styles.rowBetween, { marginBottom: 10 }]}>
            <View style={styles.weekRow}>
              <Ionicons name="calendar-outline" size={14} color="#3D32D1" />
              <Text style={styles.weekText}>Semana 8 de 16</Text>
            </View>
            <Text style={styles.cardNote}>Mitad de período</Text>
          </View>

          <Text style={styles.progressDescription}>
            Quedan 8 semanas para el cierre de evaluaciones finales. Ritmo de
            estudio constante.
          </Text>
        </Card>

        {/* Ajustes de la aplicación */}
        <Text style={styles.sectionTitle}>AJUSTES DE LA APLICACIÓN</Text>
        <Card variant="elevated" style={styles.settingsCard}>
          <TouchableOpacity
            style={[styles.settingRow, styles.rowDivider]}
            onPress={() => navigation.navigate("ProfileMenu")}
            activeOpacity={0.7}
          >
            <View style={[styles.settingIcon, { backgroundColor: "#E5E8FC" }]}>
              <Ionicons name="options-outline" size={20} color="#3D32D1" />
            </View>
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>Ajustes del Sistema</Text>
              <Text style={styles.settingSub} numberOfLines={1}>
                Zona horaria, sincronización de calendario
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.textSecondary}
            />
          </TouchableOpacity>

          <View style={[styles.settingRow, styles.rowDivider]}>
            <View style={[styles.settingIcon, { backgroundColor: "#EFE8FC" }]}>
              <Ionicons
                name="notifications-outline"
                size={20}
                color="#7C4DDB"
              />
            </View>
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>
                Alertas de bloques de estudio
              </Text>
              <Text style={styles.settingSub} numberOfLines={1}>
                Notificaciones y recordatorios Pomodoro
              </Text>
            </View>
            <Switch
              value={alertasActivas}
              onValueChange={setAlertasActivas}
              trackColor={{ false: "#D0D3DA", true: "#0B6E4F" }}
              thumbColor={palette.white}
            />
          </View>

          <TouchableOpacity style={styles.settingRow} activeOpacity={0.7}>
            <View style={[styles.settingIcon, { backgroundColor: "#FDE8D0" }]}>
              <Ionicons name="sunny-outline" size={20} color="#D97706" />
            </View>
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>Tema Visual</Text>
              <Text style={styles.settingSub} numberOfLines={1}>
                Modo Claro / Adaptativo con el sistema
              </Text>
            </View>
            <View style={styles.themeChip}>
              <Text style={styles.themeChipText}>Claro</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.textSecondary}
              style={{ marginLeft: 4 }}
            />
          </TouchableOpacity>
        </Card>

        {/* Tarjeta de Feedback */}
        <Card variant="elevated" style={styles.feedbackCard}>
          <View style={styles.feedbackHeader}>
            <View style={styles.feedbackIconWrap}>
              <Ionicons
                name="chatbubble-ellipses-outline"
                size={18}
                color="#3D32D1"
              />
            </View>
            <Text style={styles.feedbackTitle}>
              ¿Tienes sugerencias o un error?
            </Text>
          </View>

          <Text style={styles.feedbackText}>
            Ayúdanos a mejorar Stuhbit para toda la comunidad universitaria
            compartiendo tus ideas de flujo de estudio.
          </Text>

          <TouchableOpacity
            style={styles.feedbackBtn}
            onPress={() => {}}
            activeOpacity={0.85}
          >
            <Ionicons
              name="paper-plane-outline"
              size={15}
              color={palette.white}
            />
            <Text style={styles.feedbackBtnText}>Enviar Feedback</Text>
          </TouchableOpacity>
        </Card>

        {/* Botón Cerrar Sesión */}
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={cerrarSesion}
          activeOpacity={0.8}
        >
          <Ionicons name="log-out-outline" size={19} color="#C83E4D" />
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerVersion}>
            Stuhbit Mobile v2.4.0 (Build 82)
          </Text>
          <Text style={styles.footerText}>
            Hecho con dedicación para estudiantes universitarios
          </Text>
        </View>
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  // Barra superior
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  topTitle: {
    ...typography.subtitle,
    color: colors.textSecondary,
    flex: 1,
    marginLeft: spacing.sm,
    fontWeight: "600",
  },
  topAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#9D95E5",
    alignItems: "center",
    justifyContent: "center",
  },

  // Contenedor general
  screenContent: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    paddingHorizontal: 4,
    paddingTop: 6,
    paddingBottom: 24,
  },

  // Título principal "Mi Perfil"
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  pageTitle: {
    ...typography.title,
    fontSize: 22,
    color: colors.text,
  },
  pageSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  logoutIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FDECEF",
    alignItems: "center",
    justifyContent: "center",
  },

  // Tarjeta principal de perfil
  profileCard: {
    alignItems: "center",
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderRadius: 22,
    marginBottom: 18,
  },
  avatarWrap: {
    marginBottom: 14,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#3D32D1",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    ...typography.title,
    fontSize: 24,
    color: colors.textInverted,
    fontWeight: "700",
  },
  avatarBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#0B6E4F",
    borderWidth: 2.5,
    borderColor: palette.white,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    ...typography.title,
    fontSize: 20,
    color: colors.text,
  },
  career: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: 4,
  },
  dot: {
    color: colors.textSecondary,
  },
  cycle: {
    color: "#3D32D1",
    fontWeight: "700",
  },
  profileBadges: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
    marginTop: 16,
  },
  pillBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    gap: 6,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#3D32D1",
  },
  flameIcon: {
    fontSize: 12,
  },
  pillBadgeText: {
    fontSize: 12,
    fontWeight: "600",
  },

  // Tarjetas de estadísticas (compactas y centradas)
  statsRow: {
    flexDirection: "row",
    justifyContent: "center",
    width: "100%",
    maxWidth: 340,
    alignSelf: "center",
    gap: 8,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E8EAF3",
    shadowColor: "#1E1B4B",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  statValue: {
    fontSize: 19,
    lineHeight: 22,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
    textAlign: "center",
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: "600",
    color: "#64748B",
    textAlign: "center",
  },

  // Progreso del semestre
  sectionCard: {
    padding: 20,
    borderRadius: 20,
    marginBottom: 24,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardLabel: {
    ...typography.cardLabel,
    fontSize: 11,
    letterSpacing: 0.6,
    color: colors.textSecondary,
    fontWeight: "700",
  },
  percentText: {
    ...typography.cardLabel,
    fontSize: 13,
    color: "#3D32D1",
    fontWeight: "700",
  },
  cardNote: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  progressDescription: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  weekRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  weekText: {
    ...typography.caption,
    color: colors.text,
    fontWeight: "600",
  },

  // Sección de Ajustes
  sectionTitle: {
    ...typography.cardLabel,
    fontSize: 11,
    letterSpacing: 0.8,
    color: colors.textSecondary,
    fontWeight: "700",
    marginBottom: 12,
    marginLeft: 4,
  },
  settingsCard: {
    paddingHorizontal: 18,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 24,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 18,
    gap: 14,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: "#F0F1F5",
  },
  settingIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  settingText: {
    flex: 1,
    paddingRight: 4,
  },
  settingTitle: {
    ...typography.label,
    fontSize: 15,
    color: colors.text,
    fontWeight: "600",
  },
  settingSub: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 3,
  },
  themeChip: {
    backgroundColor: "#EEF0F6",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  themeChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.text,
  },

  // Tarjeta de Feedback
  feedbackCard: {
    padding: 20,
    borderRadius: 20,
    marginBottom: 36,
  },
  feedbackHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  feedbackIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#EDE9FE",
    alignItems: "center",
    justifyContent: "center",
  },
  feedbackTitle: {
    ...typography.subtitle,
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
    flex: 1,
  },
  feedbackText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    lineHeight: 19,
    marginBottom: 18,
  },
  feedbackBtn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: "#3D32D1",
    paddingVertical: 11,
    paddingHorizontal: 22,
    borderRadius: 12,
    gap: 8,
    shadowColor: "#3D32D1",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  feedbackBtnText: {
    color: palette.white,
    fontSize: 13.5,
    fontWeight: "600",
    letterSpacing: 0.2,
  },

  // Botón Cerrar Sesión
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: "#F9ECEE",
    borderWidth: 1,
    borderColor: "#F2D2D8",
    marginTop: 8,
    marginBottom: 28,
  },
  logoutText: {
    ...typography.label,
    fontSize: 15,
    fontWeight: "600",
    color: "#C83E4D",
  },

  // Footer
  footer: {
    alignItems: "center",
    paddingBottom: 16,
    gap: 4,
  },
  footerVersion: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: "700",
  },
  footerText: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: "center",
  },
});
