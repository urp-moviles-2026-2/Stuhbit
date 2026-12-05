// src/components/organisms/FocusModeSelectorCard.js
import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, palette, radius, fontSize } from "../../theme";

export const MODOS_TECNICA = [
  {
    id: "pomodoro",
    title: "Pomodoro",
    sub: "25m / 5m",
    minutes: 25,
    label: "Pomodoro Clásico",
  },
  {
    id: "deep",
    title: "Profundo",
    sub: "50m / 10m",
    minutes: 50,
    label: "Sesión Profunda",
  },
  {
    id: "free",
    title: "Libre",
    sub: "Cronómetro",
    minutes: 60,
    label: "Tiempo Libre",
  },
];

export function FocusModeSelectorCard({
  selectedMode = "pomodoro",
  onSelectMode,
  onStartSession,
  onCustomize,
  durationMinutesOverride,
  style,
}) {
  const activeMode =
    MODOS_TECNICA.find((m) => m.id === selectedMode) || MODOS_TECNICA[0];
  const sessionMinutes = durationMinutesOverride ?? activeMode.minutes;

  return (
    <View style={[styles.wrapper, style]}>
      {/* Encabezado: Modo de técnica + Personalizar */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>Modo de técnica</Text>
        <Pressable onPress={onCustomize} hitSlop={6}>
          <Text style={styles.linkText}>Personalizar</Text>
        </Pressable>
      </View>

      {/* Selector horizontal: Pomodoro / Profundo / Libre */}
      <View style={styles.presetCardsRow}>
        {MODOS_TECNICA.map((preset) => {
          const isSelected = preset.id === activeMode.id;
          return (
            <Pressable
              key={preset.id}
              onPress={() => onSelectMode?.(preset.id)}
              style={[styles.presetCard, isSelected && styles.presetCardActive]}
            >
              <Text
                style={[
                  styles.presetTitle,
                  isSelected && styles.presetTitleActive,
                ]}
              >
                {preset.title}
              </Text>
              <Text
                style={[styles.presetSub, isSelected && styles.presetSubActive]}
              >
                {preset.sub}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Tarjeta inferior con preajuste y botón principal */}
      <View style={styles.startActionCard}>
        <View style={styles.startCardHeader}>
          <View style={styles.playIconBox}>
            <Ionicons
              name="play"
              size={16}
              color={colors.primary || "#4F46E5"}
            />
          </View>
          <View style={styles.startCardInfo}>
            <Text style={styles.startCardTitle}>{activeMode.label}</Text>
            <Text style={styles.startCardSub}>
              Bloque de estudio: {sessionMinutes} minutos
            </Text>
          </View>
          <View style={styles.preajusteBadge}>
            <Text style={styles.preajusteText}>Preajuste</Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.startButton,
            pressed && styles.startButtonPressed,
          ]}
          onPress={() => onStartSession?.(activeMode, sessionMinutes)}
        >
          <Ionicons name="play" size={18} color={palette.white || "#FFFFFF"} />
          <Text style={styles.startButtonText}>
            Comenzar Sesión ({sessionMinutes} min)
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: fontSize.sm ?? 14,
    fontWeight: "700",
    color: colors.text || "#0F172A",
  },
  linkText: {
    fontSize: fontSize.xs ?? 12,
    color: colors.primary || "#4F46E5",
    fontWeight: "700",
  },
  presetCardsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  presetCard: {
    flex: 1,
    backgroundColor: colors.surface || palette.white || "#FFFFFF",
    borderRadius: radius.xl ?? 18,
    borderWidth: 1,
    borderColor: colors.border || "#E2E8F0",
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  presetCardActive: {
    backgroundColor: colors.primary || "#4F46E5",
    borderColor: colors.primary || "#4F46E5",
  },
  presetTitle: {
    fontSize: fontSize.xs ?? 13,
    fontWeight: "800",
    color: colors.text || "#0F172A",
  },
  presetTitleActive: {
    color: palette.white || "#FFFFFF",
  },
  presetSub: {
    fontSize: 11,
    color: colors.textSecondary || "#64748B",
    marginTop: 3,
    fontWeight: "500",
  },
  presetSubActive: {
    color: "rgba(255, 255, 255, 0.85)",
  },
  startActionCard: {
    backgroundColor: colors.surface || palette.white || "#FFFFFF",
    borderRadius: radius.xl ?? 18,
    borderWidth: 1,
    borderColor: colors.border || "#E2E8F0",
    padding: 16,
  },
  startCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
  },
  playIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: palette.primary?.[50] || "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  startCardInfo: {
    flex: 1,
  },
  startCardTitle: {
    fontSize: fontSize.sm ?? 14,
    fontWeight: "800",
    color: colors.text || "#0F172A",
  },
  startCardSub: {
    fontSize: 12,
    color: colors.textSecondary || "#64748B",
    marginTop: 2,
  },
  preajusteBadge: {
    backgroundColor: palette.primary?.[50] || "#EEF2FF",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  preajusteText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.primary || "#4F46E5",
  },
  startButton: {
    backgroundColor: colors.primary || "#4F46E5",
    borderRadius: radius.lg ?? 14,
    paddingVertical: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  startButtonPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },
  startButtonText: {
    color: palette.white || "#FFFFFF",
    fontWeight: "800",
    fontSize: fontSize.sm ?? 14,
  },
});
