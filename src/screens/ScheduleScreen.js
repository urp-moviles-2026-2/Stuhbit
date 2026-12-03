// src/screens/ScheduleScreen.js
import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";

import { colors, spacing, fontSize, radius } from "../theme";
import { selectAllBlocks } from "../store/scheduleSlice";
import { GlobalHeader } from "../components/organisms/GlobalHeader";
import { WeekDaySelector } from "../components/molecules/WeekDaySelector";
import { ScheduleMetricsCard } from "../components/molecules/ScheduleMetricsCard";
import { TimelineItem } from "../components/organisms/TimelineItem";
import { useSesion } from "../context/SesionContext";

export default function ScheduleScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { usuario } = useSesion();

  // 1. Obtener la lista de bloques de Redux
  const reduxBlocks = useSelector(selectAllBlocks);

  const [selectedDayIndex, setSelectedDayIndex] = useState(3); // Jueves por defecto

  // Datos de prueba con el esquema real del modal/store
  const FALLBACK_BLOCKS = [
    {
      id: "b1",
      horaInicio: "08:00",
      horaFin: "10:00",
      nombre: "Sistemas Móviles - LAB 04",
      curso: "Sistemas Móviles",
      codigoCurso: "#IF-1103",
      descripcion: "Implementar Redux Toolkit y AsyncStorage",
      status: "pendiente",
      ubicacion: "Lab Computación 2",
    },
    {
      id: "b2",
      horaInicio: "10:30",
      horaFin: "12:00",
      nombre: "Repaso de Algoritmos",
      curso: "Algoritmos y Estructuras",
      codigoCurso: "#IF-0801",
      descripcion: "Estudiar grafos y árboles binarios",
      status: "completado",
      ubicacion: "Cubículo 04",
    },
    {
      id: "b3",
      horaInicio: "14:00",
      horaFin: "16:00",
      nombre: "Lectura de Ingeniería de Software",
      curso: "Ingeniería de Software",
      codigoCurso: "#IF-0902",
      descripcion: "Capítulo 4: Patrones de arquitectura",
      status: "pendiente",
      ubicacion: "Biblioteca Piso 3",
    },
  ];

  const blocksToDisplay =
    reduxBlocks && reduxBlocks.length > 0 ? reduxBlocks : FALLBACK_BLOCKS;
  const completedCount = blocksToDisplay.filter(
    (b) => b.status === "completado",
  ).length;

  const daysData = [
    { label: "L", date: "09", active: false },
    { label: "M", date: "10", active: false },
    { label: "X", date: "11", active: false },
    { label: "J", date: "12", active: true },
    { label: "V", date: "13", active: false },
    { label: "S", date: "14", active: false },
    { label: "D", date: "15", active: false },
  ];

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="dark" translucent backgroundColor="transparent" />
      <GlobalHeader />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Header de bienvenida con la racha pill/redondeada */}
        <View style={styles.topRow}>
          <View>
            <Text style={styles.dateLabel}>JUEVES, 12 DE NOV</Text>
            <Text style={styles.welcomeText}>
              ¡Hola, {usuario?.nombre || "Francisco"}! 👋
            </Text>
          </View>

          {/* Badge de Racha totalmente redondeado estilo Pill */}
          <View style={styles.streakBadgePill}>
            <Ionicons name="flame" size={16} color="#D97706" />
            <Text style={styles.streakText}>5 días</Text>
          </View>
        </View>

        {/* Selector semanal de días */}
        <WeekDaySelector
          days={daysData}
          selectedIndex={selectedDayIndex}
          onSelectDay={(idx) => setSelectedDayIndex(idx)}
        />

        {/* Métricas del día */}
        <ScheduleMetricsCard
          completedCount={completedCount}
          totalCount={blocksToDisplay.length}
          focusedTimeText="3h 15m"
          focusedPercentageText="33%"
        />

        {/* Titular de la línea de tiempo */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Línea de Estudio y Clases{" "}
            <Text style={styles.sectionCount}>
              ({blocksToDisplay.length}{" "}
              {blocksToDisplay.length === 1 ? "sesión" : "sesiones"})
            </Text>
          </Text>
          <Pressable style={styles.filterBtn}>
            <Ionicons name="options-outline" size={16} color={colors.primary} />
            <Text style={styles.filterBtnText}>Filtrar</Text>
          </Pressable>
        </View>

        {/* Lista de bloques utilizando el componente dinámico */}
        <View style={styles.timelineList}>
          {blocksToDisplay.map((item, index) => (
            <TimelineItem
              key={item.id || `block-${index}`}
              block={item}
              onPressBlock={(block) =>
                navigation.navigate("DetalleBloque", { id: block.id })
              }
            />
          ))}
        </View>
      </ScrollView>

      {/* Botón Flotante (FAB) totalmente redondeado estilo Pill/Capsule */}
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
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  dateLabel: { fontSize: 11, fontWeight: "700", color: colors.textSecondary },
  welcomeText: { fontSize: fontSize.md, fontWeight: "800", color: colors.text },

  // Racha pill con bordes curvados 9999px (Stitch style)
  streakBadgePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  streakText: { fontSize: 12, fontWeight: "700", color: "#B45309" },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 14,
  },
  sectionTitle: {
    fontSize: fontSize.sm,
    fontWeight: "700",
    color: colors.text,
  },
  sectionCount: { fontSize: 11, fontWeight: "600", color: colors.primary },
  filterBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  filterBtnText: { fontSize: 12, fontWeight: "600", color: colors.primary },
  timelineList: { gap: 8 },

  // Botón flotante FAB con bordes cápsula totalmente redondeados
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
  fabText: { color: "#FFFFFF", fontWeight: "700", fontSize: fontSize.xs },
});
