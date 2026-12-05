import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, palette, radius, fontSize } from "../../theme";
import { Button } from "../atoms/Button";

export const FocusReceiptCard = ({
  title = "Bloque de estudio",
  course,
  date,
  day,
  schedule,
  notes,
  onReturnSchedule,
}) => {
  const rows = [
    { icon: "calendar-outline", label: "Día", value: day },
    { icon: "time-outline", label: "Horario", value: schedule },
    { icon: "document-text-outline", label: "Notas", value: notes },
  ].filter((r) => r.value);

  return (
    <View style={styles.container}>
      <View style={styles.sealCircle}>
        <Ionicons name="checkmark-done" size={28} color={palette.white} />
      </View>

      <View style={styles.pointsBadge}>
        <Ionicons name="flash" size={12} color={palette.secondary[800]} />
        <Text style={styles.pointsBadgeText}>BLOQUE COMPLETADO</Text>
      </View>

      <Text style={styles.title}>¡Sesión Completada!</Text>
      <Text style={styles.subtitle}>
        Has terminado con éxito tu bloque de {title}.
      </Text>

      <View style={styles.ticket}>
        <View style={styles.ticketHeader}>
          <View style={styles.subjectBox}>
            <View style={styles.subjectIcon}>
              <Ionicons name="book-outline" size={16} color={colors.primary} />
            </View>
            <View style={styles.subjectTexts}>
              {course ? (
                <Text style={styles.courseText} numberOfLines={1}>
                  {course.toUpperCase()}
                </Text>
              ) : null}
              <Text style={styles.subjectTitle} numberOfLines={2}>
                {title}
              </Text>
            </View>
          </View>
          <View style={styles.dateCol}>
            <Text style={styles.dateLabel}>FECHA</Text>
            <Text style={styles.dateValue}>{date}</Text>
          </View>
        </View>

        {rows.length > 0 && (
          <View style={styles.infoList}>
            {rows.map((r) => (
              <View key={r.label} style={styles.infoRow}>
                <Ionicons
                  name={r.icon}
                  size={16}
                  color={palette.neutral[500]}
                />
                <Text style={styles.infoLabel}>{r.label}</Text>
                <Text style={styles.infoValue} numberOfLines={2}>
                  {r.value}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>

      <Button
        title="Volver al Cronograma"
        onPress={onReturnSchedule}
        variant="primary"
        size="lg"
        icon={
          <Ionicons name="calendar-outline" size={18} color={palette.white} />
        }
        style={{ width: "100%", marginTop: 16 }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { alignItems: "center", width: "100%", paddingBottom: 24 },
  sealCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: palette.secondary[600],
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 4,
    borderColor: palette.secondary[100],
    marginBottom: 8,
  },
  pointsBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: palette.secondary[100],
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full || 9999,
    gap: 4,
    marginBottom: 8,
  },
  pointsBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: palette.secondary[800],
    letterSpacing: 0.4,
  },
  title: {
    fontSize: fontSize.xl || 22,
    fontWeight: "800",
    color: colors.text,
  },
  subtitle: {
    fontSize: fontSize.xs || 12,
    color: colors.textSecondary,
    marginTop: 2,
    marginBottom: 16,
    textAlign: "center",
  },
  ticket: {
    width: "100%",
    backgroundColor: palette.white,
    borderRadius: radius.xl || 16,
    borderWidth: 1,
    borderColor: palette.neutral[200],
    padding: 16,
  },
  ticketHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  subjectBox: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8 },
  subjectIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: palette.primary[50],
    alignItems: "center",
    justifyContent: "center",
  },
  subjectTexts: { flex: 1 },
  courseText: {
    fontSize: 9,
    fontWeight: "700",
    color: colors.primary,
    letterSpacing: 0.5,
  },
  subjectTitle: {
    fontSize: fontSize.xs || 13,
    fontWeight: "800",
    color: colors.text,
  },
  dateCol: { alignItems: "flex-end" },
  dateLabel: { fontSize: 9, fontWeight: "600", color: colors.textSecondary },
  dateValue: { fontSize: 11, fontWeight: "700", color: colors.text },
  infoList: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: palette.neutral[200],
    gap: 10,
  },
  infoRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  infoLabel: {
    width: 56,
    fontSize: 11,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  infoValue: {
    flex: 1,
    fontSize: 12,
    fontWeight: "700",
    color: colors.text,
  },
});
