// src/screens/CalendarScreen.js
import React, { useState, useMemo } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";

import { selectAllBlocks } from "../store/scheduleSlice.js";
import { useSesion } from "../context/SesionContext.js";
import { colors, palette, spacing, fontSize, radius } from "../theme";
import { ScreenLayout } from "../components/templates/ScreenLayout.js";
import { AppHeader } from "../components/templates/AppHeader.js";

const MESES = [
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

const DIAS_SEMANA_TEXTO = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

export default function CalendarScreen() {
  const navigation = useNavigation();
  const { usuario } = useSesion();

  // 1. Datos globales de Redux
  const blocks = useSelector(selectAllBlocks);

  // 2. Control de Fecha Dinámica
  const hoy = useMemo(() => new Date(), []);
  const [currentDate, setCurrentDate] = useState(
    new Date(hoy.getFullYear(), hoy.getMonth(), 1),
  );
  const [selectedDayNumber, setSelectedDayNumber] = useState(hoy.getDate());
  const [selectedCourseFilter, setSelectedCourseFilter] = useState("Todos");
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Navegación entre meses
  const handleMesAnterior = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1),
    );
  };

  const handleMesSiguiente = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1),
    );
  };

  // Generación matemática de la grilla de días del mes activo
  const gridDias = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const primerDiaSemana = new Date(year, month, 1).getDay();
    const offsetInicio = (primerDiaSemana + 6) % 7; // Lunes como inicio

    const totalDiasMesActual = new Date(year, month + 1, 0).getDate();
    const totalDiasMesAnterior = new Date(year, month, 0).getDate();

    const dias = [];

    // Días sobrantes del mes anterior
    for (let i = offsetInicio - 1; i >= 0; i--) {
      dias.push({ day: totalDiasMesAnterior - i, currentMonth: false });
    }

    // Días del mes actual
    for (let i = 1; i <= totalDiasMesActual; i++) {
      dias.push({ day: i, currentMonth: true });
    }

    // Días del mes siguiente para completar 35 o 42 casillas (filas completas)
    const casillasTotales = dias.length > 35 ? 42 : 35;
    const casillasRestantes = casillasTotales - dias.length;
    for (let i = 1; i <= casillasRestantes; i++) {
      dias.push({ day: i, currentMonth: false });
    }

    return dias;
  }, [currentDate]);

  // CALCULO DINÁMICO DE LA FILA DE LA SEMANA SEGÚN EL DÍA SELECCIONADO
  const indiceSemanaActiva = useMemo(() => {
    const indexDiaSeleccionado = gridDias.findIndex(
      (item) => item.currentMonth && item.day === selectedDayNumber,
    );

    if (indexDiaSeleccionado === -1) return 0; // Fallback primera semana
    return Math.floor(indexDiaSeleccionado / 7);
  }, [gridDias, selectedDayNumber]);

  // Formatear fecha seleccionada
  const { fechaSeleccionadaISO, nombreDiaSemana, esHoySeleccionado } =
    useMemo(() => {
      const year = currentDate.getFullYear();
      const month = String(currentDate.getMonth() + 1).padStart(2, "0");
      const day = String(selectedDayNumber).padStart(2, "0");
      const dateObj = new Date(year, currentDate.getMonth(), selectedDayNumber);

      const iso = `${year}-${month}-${day}`;
      const hoyIso = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;

      return {
        fechaSeleccionadaISO: iso,
        nombreDiaSemana: DIAS_SEMANA_TEXTO[dateObj.getDay()],
        esHoySeleccionado: iso === hoyIso,
      };
    }, [currentDate, selectedDayNumber, hoy]);

  // Bloques del día seleccionado
  const bloquesDelDia = useMemo(() => {
    return blocks.filter((b) => {
      const fechaBloque = b.dateISO || b.date || b.fecha;
      const diaTextoBloque = b.day || b.dia;

      if (fechaBloque && fechaBloque === fechaSeleccionadaISO) return true;
      if (
        diaTextoBloque &&
        diaTextoBloque.toLowerCase() === nombreDiaSemana.toLowerCase()
      )
        return true;
      if ((diaTextoBloque === "Hoy" || !fechaBloque) && esHoySeleccionado)
        return true;

      return false;
    });
  }, [blocks, fechaSeleccionadaISO, nombreDiaSemana, esHoySeleccionado]);

  // Cursos disponibles ÚNICAMENTE en este día
  const cursosDisponiblesDelDia = useMemo(() => {
    const list = ["Todos"];
    bloquesDelDia.forEach((b) => {
      const cursoName = b.courseCode || b.codigoCurso || b.course || b.curso;
      if (cursoName && !list.includes(cursoName)) {
        list.push(cursoName);
      }
    });
    return list;
  }, [bloquesDelDia]);

  // Bloques filtrados por píldora de asignatura
  const bloquesFiltrados = useMemo(() => {
    if (selectedCourseFilter === "Todos") return bloquesDelDia;
    return bloquesDelDia.filter((b) => {
      const code = b.courseCode || b.codigoCurso || b.course || b.curso;
      return code === selectedCourseFilter;
    });
  }, [bloquesDelDia, selectedCourseFilter]);

  const textoFechaSeleccionada = useMemo(() => {
    const fechaTemp = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      selectedDayNumber,
    );
    return `${DIAS_SEMANA_TEXTO[fechaTemp.getDay()]}, ${selectedDayNumber} de ${
      MESES[currentDate.getMonth()]
    }`;
  }, [currentDate, selectedDayNumber]);

  return (
    <View style={styles.rootWrapper}>
      <ScreenLayout
        scrollable={true}
        header={
          <AppHeader
            appName="Stuhbit"
            currentScreenTitle="Calendario Académico"
            userName={usuario?.nombre || "Estudiante"}
            onAvatarPress={() => navigation.navigate("ProfileMenu")}
            onChatPress={() => navigation.navigate("Chat")}
          />
        }
      >
        <Text style={styles.mainTitle}>Calendario Académico</Text>

        {/* Banner de Sincronización */}
        <Pressable
          style={styles.syncBanner}
          onPress={() => navigation.navigate("SyncCalendar")}
        >
          <View style={styles.syncBannerLeft}>
            <Ionicons name="refresh-outline" size={18} color={colors.primary} />
            <Text style={styles.syncBannerText}>
              Sincronizar Calendario Externo (.ics / Google...)
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.primary} />
        </Pressable>

        {/* Tarjeta del Calendario */}
        <View style={styles.calendarCard}>
          {/* Mes Header */}
          <View style={styles.monthHeader}>
            <View style={styles.monthControls}>
              <Pressable
                style={styles.navCircleBtn}
                onPress={handleMesAnterior}
              >
                <Ionicons
                  name="chevron-back"
                  size={16}
                  color={palette.neutral[700]}
                />
              </Pressable>
              <Text style={styles.monthTitle}>
                {MESES[currentDate.getMonth()]} {currentDate.getFullYear()}
              </Text>
              <Pressable
                style={styles.navCircleBtn}
                onPress={handleMesSiguiente}
              >
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={palette.neutral[700]}
                />
              </Pressable>
            </View>

            <View style={styles.viewToggleContainer}>
              <Pressable
                style={[
                  styles.toggleBtn,
                  !isCollapsed && styles.activeToggleBtn,
                ]}
                onPress={() => setIsCollapsed(false)}
              >
                <Text
                  style={[
                    styles.toggleText,
                    !isCollapsed && styles.activeToggleText,
                  ]}
                >
                  Mes
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.toggleBtn,
                  isCollapsed && styles.activeToggleBtn,
                ]}
                onPress={() => setIsCollapsed(true)}
              >
                <Text
                  style={[
                    styles.toggleText,
                    isCollapsed && styles.activeToggleText,
                  ]}
                >
                  Semana
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Header Días de la Semana */}
          <View style={styles.weekDaysHeader}>
            {["L", "M", "M", "J", "V", "S", "D"].map((d, index) => (
              <Text key={index} style={styles.weekDayText}>
                {d}
              </Text>
            ))}
          </View>

          {/* Grilla Dinámica (Mes o Semana del Día Seleccionado) */}
          <View style={styles.gridContainer}>
            {gridDias.map((item, index) => {
              const isSelected =
                selectedDayNumber === item.day && item.currentMonth;

              // VISTA SEMANA: Solo muestra los 7 casilleros de la semana a la que pertenece el día seleccionado
              if (isCollapsed) {
                const inicioSemanaIndex = indiceSemanaActiva * 7;
                const finSemanaIndex = inicioSemanaIndex + 6;
                if (index < inicioSemanaIndex || index > finSemanaIndex)
                  return null;
              }

              return (
                <Pressable
                  key={index}
                  style={styles.dayCell}
                  onPress={() => {
                    if (item.currentMonth) {
                      setSelectedDayNumber(item.day);
                      setSelectedCourseFilter("Todos");
                    }
                  }}
                >
                  <View
                    style={[
                      styles.dayNumberCircle,
                      isSelected && styles.selectedDayCircle,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayCellText,
                        !item.currentMonth && styles.otherMonthText,
                        isSelected && styles.selectedDayCellText,
                      ]}
                    >
                      {item.day}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {/* Leyenda */}
          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.dotGreen]} />
              <Text style={styles.legendText}>Completado</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.dotPurple]} />
              <Text style={styles.legendText}>Programado</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.dotOrange]} />
              <Text style={styles.legendText}>Examen / Prioridad</Text>
            </View>
          </View>

          <Pressable
            style={styles.collapseBtn}
            onPress={() => setIsCollapsed(!isCollapsed)}
          >
            <Text style={styles.collapseBtnText}>
              {isCollapsed ? "Expandir a mes" : "Contraer a semana"}
            </Text>
            <Ionicons
              name={isCollapsed ? "chevron-down" : "chevron-up"}
              size={14}
              color={palette.neutral[600]}
            />
          </Pressable>
        </View>

        {/* Header de la Agenda */}
        <View style={styles.dayAgendaHeader}>
          <View style={styles.dayTitleGroup}>
            <Ionicons
              name="calendar-outline"
              size={18}
              color={colors.primary}
            />
            <Text style={styles.agendaDateTitle}>{textoFechaSeleccionada}</Text>
          </View>
          <View style={styles.eventsCountBadge}>
            <Text style={styles.eventsCountText}>
              {bloquesFiltrados.length} eventos
            </Text>
          </View>
        </View>

        {/* Filtros Píldora (Horizontal estricto) */}
        <View style={styles.filtersWrapper}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtersScroll}
          >
            {cursosDisponiblesDelDia.map((curso) => {
              const isActive = selectedCourseFilter === curso;
              return (
                <Pressable
                  key={curso}
                  style={[
                    styles.filterPill,
                    isActive && styles.activeFilterPill,
                  ]}
                  onPress={() => setSelectedCourseFilter(curso)}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      isActive && styles.activeFilterPillText,
                    ]}
                  >
                    {curso}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Lista de Bloques */}
        <View style={styles.agendaList}>
          {bloquesFiltrados.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons
                name="calendar-clear-outline"
                size={36}
                color={palette.neutral[400]}
              />
              <Text style={styles.emptyText}>
                No hay sesiones de estudio para este día.
              </Text>
            </View>
          ) : (
            bloquesFiltrados.map((item, index) => {
              const startTime =
                item.startTime || item.horaInicio || item.start_time || "09:00";
              const endTime =
                item.endTime || item.horaFin || item.end_time || "11:00";
              const title =
                item.title || item.nombre || item.curso || "Sesión de Estudio";
              const courseCode =
                item.courseCode || item.codigoCurso || item.course || "GENERAL";
              const notes =
                item.notes || item.descripcion || "Pabellón Central / Virtual";

              return (
                <Pressable
                  key={item.id || index}
                  style={({ pressed }) => [
                    styles.eventCard,
                    pressed && styles.cardPressed,
                  ]}
                  onPress={() =>
                    navigation.navigate("DetalleBloque", { id: item.id })
                  }
                >
                  <View style={styles.eventCardHeader}>
                    <View style={styles.timeRow}>
                      <Ionicons
                        name="time-outline"
                        size={16}
                        color={palette.neutral[700]}
                      />
                      <Text style={styles.eventTimeText}>
                        {startTime} – {endTime}{" "}
                        <Text style={styles.durationText}>(2 hrs)</Text>
                      </Text>
                    </View>

                    <View style={styles.courseTag}>
                      <Text style={styles.courseTagText}>{courseCode}</Text>
                    </View>
                  </View>

                  <Text style={styles.eventTitle}>{title}</Text>

                  <View style={styles.locationRow}>
                    <Ionicons
                      name="location-outline"
                      size={14}
                      color={palette.neutral[500]}
                    />
                    <Text style={styles.locationText}>{notes}</Text>
                  </View>

                  <View style={styles.tagsRow}>
                    <View style={styles.metaTag}>
                      <Text style={styles.metaTagText}>Evaluación</Text>
                    </View>
                    <View style={styles.metaBadgeTag}>
                      <Text style={styles.metaTagText}>Ponderación 30%</Text>
                    </View>
                    <View style={styles.metaBadgeTag}>
                      <Text style={styles.metaTagText}>30m antes</Text>
                    </View>
                  </View>
                </Pressable>
              );
            })
          )}
        </View>
      </ScreenLayout>

      {/* FAB Flotante */}
      <Pressable
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
        onPress={() => navigation.navigate("AgendarBloque")}
      >
        <Ionicons name="add" size={22} color={palette.white} />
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
  mainTitle: {
    fontSize: fontSize.xl ?? 22,
    fontWeight: "800",
    color: colors.text,
    marginTop: spacing.xs ?? 6,
    marginBottom: spacing.sm ?? 12,
  },
  syncBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#EEF2FF",
    borderWidth: 1,
    borderColor: "#C7D2FE",
    borderRadius: radius.md ?? 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: spacing.md ?? 16,
  },
  syncBannerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  syncBannerText: {
    fontSize: fontSize.xs ?? 12,
    fontWeight: "700",
    color: colors.primary,
  },
  calendarCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg ?? 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: spacing.md ?? 16,
  },
  monthHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  monthControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  navCircleBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  monthTitle: {
    fontSize: fontSize.sm ?? 14,
    fontWeight: "800",
    color: colors.text,
  },
  viewToggleContainer: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    borderRadius: radius.sm ?? 8,
    padding: 2,
  },
  toggleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radius.xs ?? 6,
  },
  activeToggleBtn: {
    backgroundColor: colors.primary,
  },
  toggleText: {
    fontSize: 11,
    fontWeight: "700",
    color: palette.neutral[600],
  },
  activeToggleText: {
    color: palette.white,
  },
  weekDaysHeader: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 10,
  },
  weekDayText: {
    fontSize: 12,
    fontWeight: "700",
    color: palette.neutral[600],
    width: 32,
    textAlign: "center",
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: 8,
  },
  dayCell: {
    width: "14.28%",
    alignItems: "center",
    justifyContent: "center",
    height: 44,
  },
  dayNumberCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  selectedDayCircle: {
    backgroundColor: colors.primary,
  },
  dayCellText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.text,
  },
  otherMonthText: {
    color: palette.neutral[400],
  },
  selectedDayCellText: {
    color: palette.white,
  },
  legendRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
    marginTop: 12,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotGreen: { backgroundColor: "#10B981" },
  dotPurple: { backgroundColor: colors.primary },
  dotOrange: { backgroundColor: "#F59E0B" },
  legendText: {
    fontSize: 10,
    fontWeight: "600",
    color: palette.neutral[600],
  },
  collapseBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    marginTop: 12,
  },
  collapseBtnText: {
    fontSize: 11,
    fontWeight: "700",
    color: palette.neutral[600],
  },
  dayAgendaHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  dayTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  agendaDateTitle: {
    fontSize: fontSize.sm ?? 14,
    fontWeight: "800",
    color: colors.text,
  },
  eventsCountBadge: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.full || 9999,
  },
  eventsCountText: {
    fontSize: 10,
    fontWeight: "700",
    color: colors.primary,
  },
  filtersWrapper: {
    marginBottom: spacing.sm ?? 12,
    height: 38,
  },
  filtersScroll: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.md ?? 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignSelf: "center",
  },
  activeFilterPill: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: "700",
    color: palette.neutral[700],
  },
  activeFilterPillText: {
    color: palette.white,
  },
  agendaList: {
    gap: 12,
    paddingBottom: 90,
  },
  eventCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg ?? 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardPressed: {
    opacity: 0.9,
  },
  eventCardHeader: {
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
  eventTimeText: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.text,
  },
  durationText: {
    fontWeight: "500",
    color: colors.textSecondary,
  },
  courseTag: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.xs ?? 4,
  },
  courseTagText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.primary,
  },
  eventTitle: {
    fontSize: fontSize.xs ?? 14,
    fontWeight: "800",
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
  tagsRow: {
    flexDirection: "row",
    gap: 6,
  },
  metaTag: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.xs ?? 4,
  },
  metaBadgeTag: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.xs ?? 4,
  },
  metaTagText: {
    fontSize: 10,
    fontWeight: "600",
    color: palette.neutral[600],
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md ?? 12,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  emptyText: {
    fontSize: fontSize.xs ?? 12,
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
