// src/components/molecules/WeekDaySelector.js
import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { colors, radius, spacing, fontSize } from "../../theme";

export function WeekDaySelector({ days, selectedIndex, onSelectDay }) {
  return (
    <View style={styles.container}>
      {days.map((item, index) => {
        const isSelected = selectedIndex === index || item.active;
        return (
          <Pressable
            key={index}
            onPress={() => onSelectDay && onSelectDay(index)}
            style={[styles.dayCard, isSelected && styles.activeDayCard]}
          >
            <Text style={[styles.label, isSelected && styles.activeText]}>
              {item.label}
            </Text>
            <Text style={[styles.date, isSelected && styles.activeText]}>
              {item.date}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: colors.surface,
    padding: 8,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  dayCard: {
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: radius.md,
  },
  activeDayCard: {
    backgroundColor: colors.primary,
  },
  label: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.textSecondary,
    marginBottom: 2,
  },
  date: {
    fontSize: fontSize.xs,
    fontWeight: "700",
    color: colors.text,
  },
  activeText: {
    color: "#FFFFFF",
  },
});
