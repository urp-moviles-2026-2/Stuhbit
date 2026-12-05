import React, { useCallback, useMemo } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSelector, useDispatch } from "react-redux";
import { useFocusEffect, useNavigation } from "@react-navigation/native";

import {
  selectAllBlocks,
  updateBlock,
  hydrateBlocks,
  selectCompletedBlocksCount,
  selectTotalFocusSeconds,
} from "../store/scheduleSlice.js";
import { useSesion } from "../context/SesionContext.js";
import { fetchMisBloques } from "../services/scheduleApi.js";

import { colors, palette, spacing, fontSize, radius } from "../theme";
import { ScreenLayout } from "../components/templates/ScreenLayout.js";
import { AppHeader } from "../components/templates/AppHeader.js";

import { ScheduleMetricsCard } from "../components/molecules/ScheduleMetricsCard.js";
import { TimelineItem } from "../components/organisms/TimelineItem.js";

import { store } from "../store/index.js";

import { STATUS } from "../store/scheduleSlice.js";
import { cambiarEstadoBloque } from "../store/scheduleThunks.js";

export default function ScheduleScreen() {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { usuario } = useSesion();

  const blocks = useSelector(selectAllBlocks);
  const completedCount = useSelector(selectCompletedBlocksCount);
  const totalCount = blocks.length;

  const formatTiempoEnfocado = (seconds = 0) => {
    const mins = Math.floor(seconds / 60);
    const hours = Math.floor(mins / 60);
    const remMins = mins % 60;
    if (hours > 0) return `${hours}h ${remMins} min`;
    return `${mins} min`;
  };

  const totalFocusSeconds = useSelector(selectTotalFocusSeconds);

  // Formateador dinámico de la fecha real de hoy (ej: "JUEVES, 3 DE DICIEMBRE")
  const hoyFormateado = useMemo(() => {
    const ahora = new Date();
    const dias = [
      "Domingo",
      "Lunes",
      "Martes",
      "Miércoles",
      "Jueves",
      "Viernes",
      "Sábado",
    ];
    const meses = [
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
    return `${dias[ahora.getDay()]}, ${ahora.getDate()} de ${meses[ahora.getMonth()]}`;
  }, []);

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      async function sincronizar() {
        try {
          const remotos = await fetchMisBloques();
          if (isMounted && Array.isArray(remotos)) {
            const bloquesActuales = store.getState()?.schedule?.items || [];

            const merged = remotos.map((remoto) => {
              const local = bloquesActuales.find((b) => b.id === remoto.id);
              return local
                ? { ...local, ...remoto, status: local.status }
                : remoto;
            });

            // También conserva bloques que existan solo en local si no vinieron en remotos
            const remoteIds = new Set(remotos.map((r) => r.id));
            const soloLocales = bloquesActuales.filter(
              (b) => !remoteIds.has(b.id),
            );

            dispatch(hydrateBlocks([...merged, ...soloLocales]));
          }
        } catch (error) {
          console.error("Error al sincronizar bloques desde Supabase:", error);
        }
      }

      sincronizar();
      return () => {
        isMounted = false;
      };
    }, [dispatch]),
  );

  const handleToggleBlock = (item) => {
    const next =
      item.status === STATUS.COMPLETADO ? STATUS.PENDIENTE : STATUS.COMPLETADO;
    dispatch(cambiarEstadoBloque({ id: item.id, status: next }));
  };

  return (
    <View style={styles.rootWrapper}>
      <ScreenLayout
        scrollable={true}
        header={
          <AppHeader
            appName="Stuhbit"
            currentScreenTitle="Cronograma"
            userName={usuario?.nombre || "Estudiante"}
            onChatPress={() => navigation.navigate("Chat")}
            onAvatarPress={() => navigation.navigate("ProfileMenu")}
          />
        }
      >
        {/* 1. Saludo Inicial con Fecha Real */}
        <View style={styles.greetingHeader}>
          <Text style={styles.dateSubtitle}>{hoyFormateado.toUpperCase()}</Text>
          <Text style={styles.greetingTitle}>
            ¡Hola, {usuario?.nombre || "Estudiante"}! 👋
          </Text>
        </View>

        {/* 2. Tarjeta de Métricas Rápidas del Día */}
        <ScheduleMetricsCard
          completedBlocks={completedCount}
          totalBlocks={totalCount}
          focusedTime={formatTiempoEnfocado(totalFocusSeconds)}
          focusedPercentage=""
          style={styles.sectionSpacing}
        />

        {/* 3. Encabezado de la Sección de Cronograma */}
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionTitleGroup}>
            <Text style={styles.sectionTitle}>Línea de Estudio del Día</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{totalCount} sesiones</Text>
            </View>
          </View>
          <Pressable style={styles.filterButton}>
            <Ionicons
              name="filter-outline"
              size={14}
              color={palette.neutral[600]}
            />
            <Text style={styles.filterButtonText}>Filtrar</Text>
          </Pressable>
        </View>

        {/* 4. Lista de Bloques en la Línea de Tiempo */}
        <View style={styles.timelineContainer}>
          {blocks.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons
                name="calendar-outline"
                size={40}
                color={palette.neutral[400]}
              />
              <Text style={styles.emptyText}>
                No hay bloques programados para hoy.
              </Text>
            </View>
          ) : (
            blocks.map((item, index) => (
              <TimelineItem
                key={item.id || index}
                block={item}
                startTime={item.startTime || item.start_time}
                endTime={item.endTime || item.end_time}
                title={item.title}
                course={item.course}
                location={item.notes || "Campus / Virtual"}
                status={item.status}
                priority={item.type === "examen" ? "Prioridad Alta" : undefined}
                isLast={index === blocks.length - 1}
                onPressBlock={() =>
                  navigation.navigate("DetalleBloque", { id: item.id })
                }
                onToggleComplete={() => handleToggleBlock(item)}
                onOpenPomodoro={() =>
                  navigation.navigate("EnfoqueTab", {
                    screen: "Enfoque",
                    params: { id: item.id },
                  })
                }
              />
            ))
          )}
        </View>
      </ScreenLayout>

      {/* 5. Botón Flotante (FAB) */}
      <Pressable
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
        onPress={() => navigation.navigate("AgendarBloque")}
        accessibilityRole="button"
        accessibilityLabel="Añadir Bloque de Estudio"
      >
        <Ionicons name="add" size={20} color={palette.white} />
        <Text style={styles.fabText}>Añadir Bloque</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  rootWrapper: {
    flex: 1,
    position: "relative",
  },
  greetingHeader: {
    marginBottom: spacing.xs ?? 6,
  },
  dateSubtitle: {
    fontSize: fontSize.xxs ?? 11,
    fontWeight: "700",
    color: colors.textSecondary,
    letterSpacing: 0.8,
  },
  greetingTitle: {
    fontSize: fontSize.xl ?? 22,
    fontWeight: "800",
    color: colors.text,
    marginTop: 2,
  },
  sectionSpacing: {
    marginVertical: spacing.xs ?? 6,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: spacing.sm ?? 12,
    marginBottom: spacing.xs ?? 8,
  },
  sectionTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    fontSize: fontSize.sm ?? 14,
    fontWeight: "700",
    color: colors.text,
  },
  countBadge: {
    backgroundColor: palette.primary[50],
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.full || 9999,
  },
  countBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: colors.primary,
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  filterButtonText: {
    fontSize: fontSize.xs ?? 12,
    color: palette.neutral[600],
    fontWeight: "600",
  },
  timelineContainer: {
    marginTop: spacing.xs ?? 6,
    paddingBottom: 80,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
    gap: 8,
  },
  emptyText: {
    fontSize: fontSize.sm ?? 14,
    color: colors.textSecondary,
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 16,
    backgroundColor: colors.primary,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: radius.full || 9999,
    gap: 6,
    shadowColor: palette.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
    zIndex: 99,
  },
  fabPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  fabText: {
    color: palette.white,
    fontWeight: "700",
    fontSize: fontSize.sm ?? 14,
  },
});
