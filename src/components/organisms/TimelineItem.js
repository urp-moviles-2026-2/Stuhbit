// src/components/organisms/TimelineItem.js
import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, palette, radius, fontSize, spacing } from "../../theme";
import { STATUS } from "../../store/scheduleSlice.js";

export function TimelineItem({
  block,
  status,
  onPressBlock,
  onToggleComplete,
  onOpenPomodoro,
}) {
  if (!block) return null;

  // Normalización de datos para soportar Redux + Mocks
  const startTime = block.horaInicio || block.startTime || "08:00";
  const endTime = block.horaFin || block.endTime || "10:00";
  const title =
    block.nombre || block.title || block.curso || "Bloque de Estudio";
  const courseCode = block.codigoCurso || block.courseCode || "#STU-101";
  const description = block.descripcion || block.description || "";
  const location = block.ubicacion || block.location || "";

  const current = status ?? block.status ?? STATUS.PENDIENTE;
  const isCompleted = current === STATUS.COMPLETADO;
  const isActive = current === STATUS.EN_CURSO;
  const statusLabel = isCompleted
    ? "Completado"
    : isActive
      ? "En curso"
      : "Pendiente";

  return (
    <View style={styles.rowWrapper}>
      {/* Indicador lateral de línea de tiempo */}
      <View style={styles.timelineTrack}>
        <Pressable
          onPress={onToggleComplete}
          hitSlop={10}
          style={[
            styles.statusDot,
            isCompleted && styles.completedDot,
            isActive && styles.activeDot,
          ]}
        >
          <Ionicons
            name={isCompleted ? "checkmark" : "ellipse"}
            size={10}
            color={
              isCompleted
                ? "#FFFFFF"
                : isActive
                  ? colors.primary
                  : palette.neutral[400]
            }
          />
        </Pressable>
        <View style={styles.trackLine} />
      </View>

      {/* Tarjeta interactiva del bloque */}
      <Pressable
        onPress={onPressBlock}
        style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      >
        <View style={styles.cardHeader}>
          <View style={styles.timeRow}>
            <Ionicons
              name="time-outline"
              size={12}
              color={colors.textSecondary}
            />
            <Text style={styles.timeText}>
              {startTime} - {endTime}
            </Text>
          </View>

          <View style={styles.headerRightGroup}>
            <View
              style={[
                styles.statusBadge,
                isCompleted ? styles.completedBadge : styles.pendingBadge,
              ]}
            >
              <Text
                style={[
                  styles.statusBadgeText,
                  isCompleted ? styles.completedText : styles.pendingText,
                ]}
              >
                {statusLabel}
              </Text>
            </View>

            {onOpenPomodoro && !isCompleted ? (
              <Pressable onPress={onOpenPomodoro} hitSlop={8}>
                <Ionicons
                  name="timer-outline"
                  size={18}
                  color={colors.primary}
                />
              </Pressable>
            ) : null}
          </View>
        </View>

        <Text style={[styles.title, isCompleted && styles.completedTitle]}>
          {title}
        </Text>

        <View style={styles.metaRow}>
          <View style={styles.codeTag}>
            <Text style={styles.codeTagText}>{courseCode}</Text>
          </View>

          {location ? (
            <View style={styles.locationTag}>
              <Ionicons
                name="location-outline"
                size={12}
                color={colors.textSecondary}
              />
              <Text style={styles.locationText}>{location}</Text>
            </View>
          ) : null}
        </View>

        {description ? (
          <Text style={styles.description} numberOfLines={2}>
            {description}
          </Text>
        ) : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  rowWrapper: {
    flexDirection: "row",
    marginBottom: spacing.xs,
  },
  timelineTrack: {
    width: 28,
    alignItems: "center",
    paddingTop: 16,
  },
  statusDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: palette.neutral[300],
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  completedDot: {
    backgroundColor: "#059669",
    borderColor: "#059669",
  },
  activeDot: {
    borderColor: colors.primary,
  },
  trackLine: {
    position: "absolute",
    top: 34,
    bottom: -10,
    width: 2,
    backgroundColor: palette.neutral[200],
  },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    padding: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginLeft: 6,
  },
  pressed: {
    opacity: 0.9,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  headerRightGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  timeText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  pendingBadge: {
    backgroundColor: palette.neutral[100],
  },
  completedBadge: {
    backgroundColor: "#ECFDF5",
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: "700",
  },
  pendingText: {
    color: colors.textSecondary,
  },
  completedText: {
    color: "#047857",
  },
  title: {
    fontSize: fontSize.xs,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 6,
  },
  completedTitle: {
    textDecorationLine: "line-through",
    color: colors.textSecondary,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  codeTag: {
    backgroundColor: palette.primary[50],
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.xs,
  },
  codeTagText: {
    fontSize: 10,
    fontWeight: "700",
    color: colors.primary,
  },
  locationTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  locationText: {
    fontSize: 10,
    color: colors.textSecondary,
  },
  description: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 4,
  },
});
