// src/components/molecules/AcademicCalendarCard.js
import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, palette, radius, fontSize, spacing } from "../../theme";

const MONTH_NAMES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

const DAYS_HEADER = ["L", "M", "M", "J", "V", "S", "D"];

// Matriz de días mock para la demo de Noviembre 2026
const MONTH_DAYS_GRID = [
  [
    { day: 27, inMonth: false },
    { day: 28, inMonth: false },
    { day: 29, inMonth: false },
    { day: 30, inMonth: false },
    { day: 31, inMonth: false },
    { day: 1, inMonth: true },
    { day: 2, inMonth: true, dots: ["#059669"] },
  ],
  [
    { day: 3, inMonth: true },
    { day: 4, inMonth: true, dots: ["#D97706"] },
    { day: 5, inMonth: true },
    { day: 6, inMonth: true, dots: ["#6366F1"] },
    { day: 7, inMonth: true },
    { day: 8, inMonth: true },
    { day: 9, inMonth: true, dots: ["#059669"] },
  ],
  [
    { day: 10, inMonth: true },
    { day: 11, inMonth: true, dots: ["#D97706"] },
    {
      day: 12,
      inMonth: true,
      selected: true,
      dots: ["#059669", "#6366F1", "#D97706"],
    },
    { day: 13, inMonth: true },
    { day: 14, inMonth: true, dots: ["#059669"] },
    { day: 15, inMonth: true },
    { day: 16, inMonth: true },
  ],
  [
    { day: 17, inMonth: true, dots: ["#6366F1"] },
    { day: 18, inMonth: true },
    { day: 19, inMonth: true, dots: ["#059669"] },
    { day: 20, inMonth: true, dots: ["#D97706"] },
    { day: 21, inMonth: true },
    { day: 22, inMonth: true },
    { day: 23, inMonth: true },
  ],
  [
    { day: 24, inMonth: true },
    { day: 25, inMonth: true, dots: ["#6366F1"] },
    { day: 26, inMonth: true },
    { day: 27, inMonth: true, dots: ["#059669"] },
    { day: 28, inMonth: true },
    { day: 29, inMonth: true },
    { day: 30, inMonth: true, dots: ["#D97706"] },
  ],
];

export function AcademicCalendarCard({ selectedDay, onSelectDay }) {
  const [viewMode, setViewMode] = useState("Mes"); // 'Mes' | 'Semana'
  const [currentMonthIndex, setCurrentMonthIndex] = useState(10); // Noviembre (index 10)
  const [currentYear, setCurrentYear] = useState(2026);

  const handlePrevMonth = () => {
    if (currentMonthIndex === 0) {
      setCurrentMonthIndex(11);
      setCurrentYear((prev) => prev - 1);
    } else {
      setCurrentMonthIndex((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonthIndex === 11) {
      setCurrentMonthIndex(0);
      setCurrentYear((prev) => prev + 1);
    } else {
      setCurrentMonthIndex((prev) => prev + 1);
    }
  };

  // Si está en modo Semana, solo mostramos la tercera semana que contiene el día seleccionado (12)
  const displayedGrid =
    viewMode === "Semana" ? [MONTH_DAYS_GRID[2]] : MONTH_DAYS_GRID;

  return (
    <View style={styles.cardContainer}>
      {/* 1. Header con Navegación de Mes (Sin botón "Hoy") */}
      <View style={styles.monthSelectorRow}>
        <View style={styles.navButtonsGroup}>
          <Pressable style={styles.arrowBtn} onPress={handlePrevMonth}>
            <Ionicons name="chevron-back" size={16} color={colors.text} />
          </Pressable>
          <Text style={styles.monthTitle}>
            {MONTH_NAMES[currentMonthIndex]} {currentYear}
          </Text>
          <Pressable style={styles.arrowBtn} onPress={handleNextMonth}>
            <Ionicons name="chevron-forward" size={16} color={colors.text} />
          </Pressable>
        </View>

        {/* Switch Mes / Semana */}
        <View style={styles.viewSwitchBg}>
          <Pressable
            style={[
              styles.switchOption,
              viewMode === "Mes" && styles.switchActive,
            ]}
            onPress={() => setViewMode("Mes")}
          >
            <Text
              style={[
                styles.switchText,
                viewMode === "Mes" && styles.switchTextActive,
              ]}
            >
              Mes
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.switchOption,
              viewMode === "Semana" && styles.switchActive,
            ]}
            onPress={() => setViewMode("Semana")}
          >
            <Text
              style={[
                styles.switchText,
                viewMode === "Semana" && styles.switchTextActive,
              ]}
            >
              Semana
            </Text>
          </Pressable>
        </View>
      </View>

      {/* 2. Cabecera con días de la semana (L M M J V S D) */}
      <View style={styles.daysHeaderRow}>
        {DAYS_HEADER.map((d, index) => (
          <Text key={index} style={styles.dayHeaderCell}>
            {d}
          </Text>
        ))}
      </View>

      {/* 3. Cuadrícula de días */}
      <View style={styles.gridContainer}>
        {displayedGrid.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.gridRow}>
            {row.map((item, colIndex) => {
              const isSelected = item.inMonth && item.day === selectedDay;
              return (
                <Pressable
                  key={colIndex}
                  disabled={!item.inMonth}
                  onPress={() => onSelectDay(item.day)}
                  style={styles.dayCellWrapper}
                >
                  <View
                    style={[
                      styles.dayCell,
                      isSelected && styles.selectedDayCell,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        !item.inMonth && styles.outMonthText,
                        isSelected && styles.selectedDayText,
                      ]}
                    >
                      {item.day}
                    </Text>

                    {/* Dots indicativos de tipos de eventos */}
                    {item.dots && !isSelected ? (
                      <View style={styles.dotsRow}>
                        {item.dots.map((dotColor, dIdx) => (
                          <View
                            key={dIdx}
                            style={[styles.dot, { backgroundColor: dotColor }]}
                          />
                        ))}
                      </View>
                    ) : null}

                    {/* Dots blancos cuando el día está activo */}
                    {item.dots && isSelected ? (
                      <View style={styles.dotsRow}>
                        {item.dots.map((_, dIdx) => (
                          <View
                            key={dIdx}
                            style={[styles.dot, { backgroundColor: "#FFFFFF" }]}
                          />
                        ))}
                      </View>
                    ) : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      {/* 4. Leyenda de Colores */}
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: "#059669" }]} />
          <Text style={styles.legendText}>Completado</Text>
        </View>
        <View style={styles.legendItem}>
          <View
            style={[styles.legendDot, { backgroundColor: colors.primary }]}
          />
          <Text style={styles.legendText}>Programado</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: "#B45309" }]} />
          <Text style={styles.legendText}>Examen / Prioridad</Text>
        </View>
      </View>

      {/* 5. Botón Contraer/Expandir semana */}
      <Pressable
        style={styles.toggleCollapseBtn}
        onPress={() => setViewMode(viewMode === "Mes" ? "Semana" : "Mes")}
      >
        <Text style={styles.toggleCollapseText}>
          {viewMode === "Mes" ? "Contraer a semana" : "Expandir a mes"}
        </Text>
        <Ionicons
          name={viewMode === "Mes" ? "chevron-up" : "chevron-down"}
          size={14}
          color={colors.textSecondary}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  monthSelectorRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  navButtonsGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  arrowBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  monthTitle: {
    fontSize: fontSize.xs,
    fontWeight: "700",
    color: colors.text,
  },
  viewSwitchBg: {
    flexDirection: "row",
    backgroundColor: palette.neutral[100],
    padding: 3,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  switchOption: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  switchActive: {
    backgroundColor: colors.primary,
  },
  switchText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  switchTextActive: {
    color: "#FFFFFF",
  },
  daysHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  dayHeaderCell: {
    flex: 1,
    textAlign: "center",
    fontSize: 11,
    fontWeight: "700",
    color: colors.textSecondary,
  },
  gridContainer: {
    gap: 8,
  },
  gridRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  dayCellWrapper: {
    flex: 1,
    alignItems: "center",
  },
  dayCell: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  selectedDayCell: {
    backgroundColor: colors.primary,
  },
  dayText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.text,
  },
  outMonthText: {
    color: palette.neutral[400],
  },
  selectedDayText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  dotsRow: {
    flexDirection: "row",
    gap: 2,
    marginTop: 2,
    position: "absolute",
    bottom: 3,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  legendRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: palette.neutral[100],
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 10,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  toggleCollapseBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    marginTop: 12,
  },
  toggleCollapseText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.textSecondary,
  },
});
