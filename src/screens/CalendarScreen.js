// src/screens/CalendarScreen.js
import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

import { colors, spacing, fontSize, radius, palette } from "../theme";
import { GlobalHeader } from "../components/organisms/GlobalHeader";
import { AcademicCalendarCard } from "../components/molecules/AcademicCalendarCard";

const MOCK_EVENTS = [
  {
    id: "e1",
    time: "09:00 – 11:00",
    duration: "2 hrs",
    courseCode: "SIS-402",
    title: "Examen Parcial – Sistemas Móviles",
    location: "Aula A-304 · Pabellón Central",
    badges: ["Evaluación", "Ponderación 30%", "30m antes"],
    color: colors.primary,
  },
  {
    id: "e2",
    time: "14:00 – 16:30",
    duration: "2.5 hrs",
    courseCode: "BD-301",
    title: "Entrega Sprint 3 – Base de Datos II",
    location: "Virtual · Plataforma Microsoft Teams",
    badges: ["Entrega Obligatoria", "Hito Grupal"],
    color: "#059669",
  },
  {
    id: "e3",
    time: "17:00 – 18:30",
    duration: "1.5 hrs",
    courseCode: "RED-204",
    title: "Taller Práctico: Routing & IPv6",
    location: "Lab Computación 4 · Presencial",
    badges: ["Laboratorio", "Guía PacketTracer"],
    color: "#B45309",
  },
];

export default function CalendarScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  const [selectedDay, setSelectedDay] = useState(12);
  const [selectedFilter, setSelectedFilter] = useState("Todos");

  const filters = ["Todos", "SIS-402 · Móviles", "BD-301 · Base de Datos"];

  const filteredEvents =
    selectedFilter === "Todos"
      ? MOCK_EVENTS
      : MOCK_EVENTS.filter(
          (e) => e.courseCode === selectedFilter.split(" ")[0],
        );

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="dark" translucent backgroundColor="transparent" />
      <GlobalHeader />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Título de la vista (Sin subtítulo 'Planificación global') */}
        <View style={styles.titleRow}>
          <Text style={styles.screenTitle}>Calendario Académico</Text>
        </View>

        {/* Banner de Sincronización de Calendario Externo */}
        <Pressable
          style={styles.syncBanner}
          onPress={() => navigation.navigate("SyncCalendar")}
        >
          <Ionicons name="sync-outline" size={18} color={colors.primary} />
          <Text style={styles.syncText}>
            Sincronizar Calendario Externo (.ics / Google...)
          </Text>
          <Ionicons name="chevron-forward" size={16} color={colors.primary} />
        </Pressable>

        {/* Componente Interactivo de Calendario Mensual / Semanal */}
        <AcademicCalendarCard
          selectedDay={selectedDay}
          onSelectDay={(day) => setSelectedDay(day)}
        />

        {/* Encabezado del Día seleccionado y Filtros de Cursos */}
        <View style={styles.dayHeaderRow}>
          <View style={styles.dayTitleGroup}>
            <Ionicons
              name="calendar-outline"
              size={18}
              color={colors.primary}
            />
            <Text style={styles.dayTitleText}>
              Jueves, {selectedDay} de Noviembre
            </Text>
          </View>

          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>
              {filteredEvents.length} eventos
            </Text>
          </View>
        </View>

        {/* Filtros horizontales por curso */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterRow}
        >
          {filters.map((filter) => (
            <Pressable
              key={filter}
              onPress={() => setSelectedFilter(filter)}
              style={[
                styles.filterChip,
                selectedFilter === filter && styles.filterChipActive,
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selectedFilter === filter && styles.filterChipTextActive,
                ]}
              >
                {filter}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Lista de Eventos Académicos */}
        <View style={styles.eventsList}>
          {filteredEvents.map((event) => (
            <View key={event.id} style={styles.eventCard}>
              <View style={styles.cardHeader}>
                <View style={styles.timeRow}>
                  <Ionicons
                    name="time-outline"
                    size={15}
                    color={colors.textSecondary}
                  />
                  <Text style={styles.timeText}>
                    {event.time}{" "}
                    <Text style={styles.durationText}>({event.duration})</Text>
                  </Text>
                </View>

                <View
                  style={[
                    styles.courseBadge,
                    { backgroundColor: event.color + "15" },
                  ]}
                >
                  <Text
                    style={[styles.courseBadgeText, { color: event.color }]}
                  >
                    {event.courseCode}
                  </Text>
                </View>
              </View>

              <Text style={styles.eventTitle}>{event.title}</Text>

              {event.location ? (
                <View style={styles.locationRow}>
                  <Ionicons
                    name="location-outline"
                    size={13}
                    color={colors.textSecondary}
                  />
                  <Text style={styles.locationText}>{event.location}</Text>
                </View>
              ) : null}

              <View style={styles.badgesRow}>
                {event.badges.map((b, i) => (
                  <View key={i} style={styles.tagBadge}>
                    <Text style={styles.tagBadgeText}>{b}</Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Botón Flotante Redondeado (Pill Style) */}
      <Pressable
        style={styles.roundedFab}
        onPress={() => navigation.navigate("AgendarBloque")}
      >
        <Ionicons name="add" size={22} color="#FFFFFF" />
        <Text style={styles.fabText}>Añadir Bloque</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  container: {
    paddingHorizontal: spacing.md,
    paddingBottom: 110,
    paddingTop: spacing.sm,
  },
  titleRow: {
    marginBottom: spacing.xs,
  },
  screenTitle: {
    fontSize: fontSize.md,
    fontWeight: "800",
    color: colors.text,
  },
  syncBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: palette.primary[50],
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: radius.md,
    marginVertical: spacing.md,
    borderWidth: 1,
    borderColor: palette.primary[100],
  },
  syncText: {
    flex: 1,
    marginLeft: 10,
    fontSize: fontSize.xs,
    fontWeight: "600",
    color: colors.primary,
  },
  dayHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
    marginBottom: 10,
  },
  dayTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dayTitleText: {
    fontSize: fontSize.sm,
    fontWeight: "800",
    color: colors.text,
  },
  countBadge: {
    backgroundColor: palette.primary[50],
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  countBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.primary,
  },
  filterRow: {
    marginBottom: 14,
    flexGrow: 0,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterChipText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  filterChipTextActive: {
    color: "#FFFFFF",
  },
  eventsList: {
    gap: 12,
  },
  eventCard: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  timeText: {
    fontSize: fontSize.xs,
    fontWeight: "700",
    color: colors.text,
  },
  durationText: {
    color: colors.textSecondary,
    fontWeight: "400",
  },
  courseBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.xs,
  },
  courseBadgeText: {
    fontSize: 11,
    fontWeight: "700",
  },
  eventTitle: {
    fontSize: fontSize.xs,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 6,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 10,
  },
  locationText: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  badgesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  tagBadge: {
    backgroundColor: palette.neutral[100],
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.xs,
  },
  tagBadgeText: {
    fontSize: 10,
    color: colors.textSecondary,
    fontWeight: "600",
  },
  roundedFab: {
    position: "absolute",
    bottom: 24,
    right: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.primary,
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: 9999,
    elevation: 6,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  fabText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: fontSize.xs,
  },
});
