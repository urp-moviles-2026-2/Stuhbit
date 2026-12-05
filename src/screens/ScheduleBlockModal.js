// src/components/organisms/ScheduleBlockModal.js
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Platform,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useDispatch } from "react-redux";
import { useNavigation } from "@react-navigation/native";

import { addBlock } from "../store/scheduleSlice.js";
import { insertBloqueRemoto, fetchMisCursos } from "../services/scheduleApi.js";
import { colors, palette, spacing, fontSize, radius } from "../theme";

// Colores para los indicadores de materias utilizando la paleta centralizada
const COLOR_DOTS = [
  colors.primary || "#4F46E5",
  palette.indigo?.[500] || "#6366F1",
  palette.amber?.[500] || "#F59E0B",
  palette.emerald?.[500] || "#10B981",
  palette.pink?.[500] || "#EC4899",
  palette.purple?.[500] || "#8B5CF6",
];

const DURACIONES = [
  { id: "45m", label: "45 min", minutes: 45 },
  { id: "1h", label: "1h", minutes: 60 },
  { id: "1h30m", label: "1h 30m", minutes: 90 },
  { id: "2h", label: "2h", minutes: 120 },
];

function calcularHoraFin(horaInicio = "08:00", duracionMinutos = 60) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(horaInicio.trim());
  if (!match) return "09:00";

  const horas = Number(match[1]);
  const minutos = Number(match[2]);
  if (
    Number.isNaN(horas) ||
    Number.isNaN(minutos) ||
    horas < 0 ||
    horas > 23 ||
    minutos < 0 ||
    minutos > 59
  ) {
    return "09:00";
  }

  const totalMinutos = (horas * 60 + minutos + duracionMinutos) % (24 * 60);
  const finHoras = String(Math.floor(totalMinutos / 60)).padStart(2, "0");
  const finMinutos = String(totalMinutos % 60).padStart(2, "0");
  return `${finHoras}:${finMinutos}`;
}

export default function ScheduleBlockModal({ visible, onClose }) {
  const dispatch = useDispatch();
  const navigation = useNavigation();

  // Estados del Formulario
  const [titulo, setTitulo] = useState("");
  const [cursoSeleccionado, setCursoSeleccionado] = useState(null);
  const [duracionSeleccionada, setDuracionSeleccionada] = useState(
    DURACIONES[1],
  ); // por defecto 1h
  const [horaInicio, setHoraInicio] = useState("10:00");
  const [horaFin, setHoraFin] = useState(() => calcularHoraFin("10:00", 60));
  const [prioridad, setPrioridad] = useState("Media"); // 'Normal' | 'Media' | 'Alta'
  const [notas, setNotas] = useState("");

  // Cursos reales desde Supabase
  const [listaCursos, setListaCursos] = useState([]);
  const [cargandoCursos, setCargandoCursos] = useState(false);
  const [guardando, setGuardando] = useState(false);

  // Recalcula la hora de fin previsto cuando cambia la hora de inicio o la duración seleccionada
  useEffect(() => {
    setHoraFin(calcularHoraFin(horaInicio, duracionSeleccionada.minutes));
  }, [horaInicio, duracionSeleccionada]);

  // Cierre seguro (soporta invocación como Modal o como Pantalla)
  const cerrarModalOScreen = () => {
    if (typeof onClose === "function") {
      onClose();
    } else if (navigation && typeof navigation.goBack === "function") {
      navigation.goBack();
    }
  };

  useEffect(() => {
    if (visible !== false) {
      cargarCursosDinamicos();
    }
  }, [visible]);

  const cargarCursosDinamicos = async () => {
    try {
      setCargandoCursos(true);
      const cursosBD = await fetchMisCursos();
      setListaCursos(cursosBD);
      if (cursosBD.length > 0) {
        setCursoSeleccionado(cursosBD[0]);
      } else {
        setCursoSeleccionado(null);
      }
    } catch (err) {
      console.error("Error al cargar lista de cursos:", err);
    } finally {
      setCargandoCursos(false);
    }
  };

  const handleGuardarBloque = async () => {
    if (!titulo.trim()) {
      const msg = "Por favor ingresa el título o meta del bloque.";
      Platform.OS === "web"
        ? window.alert(msg)
        : Alert.alert("Campo Requerido", msg);
      return;
    }

    if (!cursoSeleccionado) {
      const msg = "Debes seleccionar una asignatura.";
      Platform.OS === "web"
        ? window.alert(msg)
        : Alert.alert("Asignatura requerida", msg);
      return;
    }

    try {
      setGuardando(true);

      const nuevoBloquePayload = {
        titulo: titulo.trim(),
        curso: cursoSeleccionado.code || cursoSeleccionado.name,
        course_id: cursoSeleccionado.id,
        horaInicio,
        horaFin,
        dia: "Hoy",
        notes: notas.trim(),
        type: prioridad === "Alta" ? "examen" : "estudio",
        status: "pendiente",
      };

      const bloqueRemoto = await insertBloqueRemoto(nuevoBloquePayload);
      dispatch(addBlock(bloqueRemoto));

      // Reset y cerrar seguro
      setTitulo("");
      setNotas("");
      cerrarModalOScreen();
    } catch (err) {
      console.error("Error al crear bloque:", err);
      const errorMsg = err.message || "No se pudo crear el bloque de estudio.";
      Platform.OS === "web"
        ? window.alert(errorMsg)
        : Alert.alert("Error", errorMsg);
    } finally {
      setGuardando(false);
    }
  };

  const handleIrASincronizar = () => {
    cerrarModalOScreen();
    navigation.navigate("SyncCalendar");
  };

  return (
    <Modal
      visible={visible !== undefined ? visible : true}
      animationType="slide"
      transparent={true}
      onRequestClose={cerrarModalOScreen}
    >
      <View style={styles.backdrop}>
        <View style={styles.modalCard}>
          {/* Top Handle Bar */}
          <View style={styles.handleBar} />

          {/* Encabezado con Botón Cerrar */}
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.modalTitle}>Añadir Bloque de Estudio</Text>
              <Text style={styles.modalSubtitle}>
                Programa una sesión enfocada o sincroniza con tu horario
              </Text>
            </View>
            <Pressable style={styles.closeBtn} onPress={cerrarModalOScreen}>
              <Ionicons
                name="close-outline"
                size={20}
                color={palette.neutral?.[700] || "#334155"}
              />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.formScroll}
          >
            {/* 1. Materia / Asignatura */}
            <View style={styles.sectionRowHeader}>
              <Text style={styles.fieldLabel}>Materia / Asignatura</Text>
              <Text style={styles.requiredText}>Requerido</Text>
            </View>

            {cargandoCursos ? (
              <ActivityIndicator
                size="small"
                color={colors.primary}
                style={{ marginVertical: 10 }}
              />
            ) : listaCursos.length === 0 ? (
              <View style={styles.noCoursesBox}>
                <Text style={styles.noCoursesText}>
                  No tienes asignaturas registradas.
                </Text>
                <Pressable
                  style={styles.btnSyncInline}
                  onPress={handleIrASincronizar}
                >
                  <Ionicons
                    name="cloud-download-outline"
                    size={15}
                    color={colors.primary}
                  />
                  <Text style={styles.btnSyncInlineText}>
                    Sincronizar con calendario
                  </Text>
                </Pressable>
              </View>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.pillsScroll}
              >
                {listaCursos.map((curso, index) => {
                  const isSelected = cursoSeleccionado?.id === curso.id;
                  const dotColor = COLOR_DOTS[index % COLOR_DOTS.length];
                  return (
                    <Pressable
                      key={curso.id}
                      style={[
                        styles.materiaPill,
                        isSelected && styles.activeMateriaPill,
                      ]}
                      onPress={() => setCursoSeleccionado(curso)}
                    >
                      <View
                        style={[
                          styles.colorDot,
                          {
                            backgroundColor: isSelected
                              ? palette.white
                              : dotColor,
                          },
                        ]}
                      />
                      <Text
                        style={[
                          styles.materiaPillText,
                          isSelected && styles.activeMateriaPillText,
                        ]}
                      >
                        {curso.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}

            {/* 2. Título o Meta del Bloque */}
            <Text style={styles.fieldLabel}>Título o Meta del Bloque</Text>
            <View style={styles.inputIconWrapper}>
              <Ionicons
                name="create-outline"
                size={18}
                color={palette.neutral?.[500] || "#64748B"}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.textInputWithIcon}
                placeholder="Derivadas Parciales y Guía 4"
                placeholderTextColor={palette.neutral?.[400] || "#94A3B8"}
                value={titulo}
                onChangeText={setTitulo}
              />
            </View>

            {/* 3. Horario & Duración Estimada */}
            <Text style={styles.fieldLabel}>Horario & Duración Estimada</Text>
            <View style={styles.timeInputsRow}>
              {/* Inicio */}
              <View style={styles.timeCard}>
                <View>
                  <Text style={styles.timeCardLabel}>Inicio</Text>
                  <TextInput
                    style={styles.timeCardInput}
                    value={horaInicio}
                    onChangeText={setHoraInicio}
                  />
                </View>
                <Ionicons
                  name="time-outline"
                  size={20}
                  color={colors.primary}
                />
              </View>

              {/* Fin Previsto */}
              <View style={styles.timeCard}>
                <View>
                  <Text style={styles.timeCardLabel}>Fin previsto</Text>
                  <TextInput
                    style={styles.timeCardInput}
                    value={horaFin}
                    onChangeText={setHoraFin}
                  />
                </View>
                <Ionicons
                  name="refresh-outline"
                  size={20}
                  color={colors.primary}
                />
              </View>
            </View>

            {/* Chips de duración rápida */}
            <View style={styles.durationsRow}>
              {DURACIONES.map((durItem) => {
                const isAct = duracionSeleccionada.id === durItem.id;
                return (
                  <Pressable
                    key={durItem.id}
                    style={[styles.durChip, isAct && styles.activeDurChip]}
                    onPress={() => setDuracionSeleccionada(durItem)}
                  >
                    <Text
                      style={[
                        styles.durChipText,
                        isAct && styles.activeDurChipText,
                      ]}
                    >
                      {durItem.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* 4. Nivel de Prioridad */}
            <Text style={styles.fieldLabel}>Nivel de Prioridad</Text>
            <View style={styles.priorityRow}>
              {/* Normal */}
              <Pressable
                style={[
                  styles.priorityBtn,
                  prioridad === "Normal" && styles.activePriorityNormal,
                ]}
                onPress={() => setPrioridad("Normal")}
              >
                <View
                  style={[styles.priorityDot, { backgroundColor: "#6B7280" }]}
                />
                <Text
                  style={[
                    styles.priorityText,
                    prioridad === "Normal" && styles.activePriorityText,
                  ]}
                >
                  Normal
                </Text>
              </Pressable>

              {/* Media */}
              <Pressable
                style={[
                  styles.priorityBtn,
                  prioridad === "Media" && styles.activePriorityMedia,
                ]}
                onPress={() => setPrioridad("Media")}
              >
                <View
                  style={[styles.priorityDot, { backgroundColor: "#F59E0B" }]}
                />
                <Text
                  style={[
                    styles.priorityText,
                    prioridad === "Media" && styles.activePriorityText,
                  ]}
                >
                  Media
                </Text>
              </Pressable>

              {/* Alta */}
              <Pressable
                style={[
                  styles.priorityBtn,
                  prioridad === "Alta" && styles.activePriorityAlta,
                ]}
                onPress={() => setPrioridad("Alta")}
              >
                <View
                  style={[styles.priorityDot, { backgroundColor: "#D97706" }]}
                />
                <Text
                  style={[
                    styles.priorityText,
                    prioridad === "Alta" && styles.activePriorityText,
                  ]}
                >
                  Alta
                </Text>
              </Pressable>
            </View>
          </ScrollView>

          {/* Botón Principal y Borrador */}
          <View style={styles.footerContainer}>
            <Pressable
              style={({ pressed }) => [
                styles.btnCrear,
                pressed && styles.btnPressed,
                guardando && styles.btnDisabled,
              ]}
              onPress={handleGuardarBloque}
              disabled={guardando}
            >
              {guardando ? (
                <ActivityIndicator color={palette.white} />
              ) : (
                <>
                  <Ionicons
                    name="add-circle-outline"
                    size={22}
                    color={palette.white}
                  />
                  <Text style={styles.btnCrearText}>
                    Crear Bloque de Estudio
                  </Text>
                </>
              )}
            </Pressable>

            <Pressable onPress={cerrarModalOScreen} style={styles.btnBorrador}>
              <Text style={styles.btnBorradorText}>Guardar como borrador</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.4)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: colors.surface || palette.white,
    borderTopLeftRadius: radius.xl ?? 32,
    borderTopRightRadius: radius.xl ?? 32,
    paddingHorizontal: spacing.md ?? 20,
    paddingTop: spacing.xs ?? 12,
    paddingBottom: spacing.lg ?? 24,
    maxHeight: "90%",
  },
  handleBar: {
    width: 48,
    height: 5,
    backgroundColor: colors.border || "#CBD5E1",
    borderRadius: radius.xs ?? 3,
    alignSelf: "center",
    marginBottom: spacing.sm ?? 16,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: spacing.sm ?? 16,
  },
  modalTitle: {
    fontSize: fontSize.lg ?? 18,
    fontWeight: "800",
    color: colors.text || "#0F172A",
  },
  modalSubtitle: {
    fontSize: fontSize.xs ?? 12,
    color: colors.textSecondary || "#64748B",
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: radius.full ?? 16,
    backgroundColor: colors.background || "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  formScroll: {
    gap: spacing.xs ?? 12,
    paddingBottom: spacing.xs ?? 12,
  },
  sectionRowHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  fieldLabel: {
    fontSize: fontSize.xs ?? 13,
    fontWeight: "700",
    color: colors.text || "#0F172A",
    marginTop: 4,
  },
  requiredText: {
    fontSize: fontSize.xxs ?? 11,
    color: colors.textSecondary || "#64748B",
  },
  pillsScroll: {
    gap: 8,
    paddingVertical: 4,
  },
  materiaPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.background || "#F1F5F9",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.full ?? 20,
    gap: 8,
  },
  activeMateriaPill: {
    backgroundColor: colors.primary || "#4F46E5",
  },
  colorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  materiaPillText: {
    fontSize: fontSize.xs ?? 13,
    fontWeight: "700",
    color: palette.neutral?.[700] || "#334155",
  },
  activeMateriaPillText: {
    color: palette.white,
  },
  noCoursesBox: {
    padding: spacing.sm ?? 12,
    backgroundColor: palette.primary?.[50] || "#EEF2FF",
    borderRadius: radius.md ?? 12,
    alignItems: "center",
    gap: 6,
  },
  noCoursesText: {
    fontSize: fontSize.xs ?? 12,
    color: colors.textSecondary || "#475569",
  },
  btnSyncInline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  btnSyncInlineText: {
    fontSize: fontSize.xs ?? 12,
    fontWeight: "700",
    color: colors.primary,
  },
  inputIconWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.background || "#F8FAFC",
    borderWidth: 1,
    borderColor: colors.border || "#F1F5F9",
    borderRadius: radius.lg ?? 16,
    paddingHorizontal: 14,
    height: 52,
  },
  inputIcon: {
    marginRight: 10,
  },
  textInputWithIcon: {
    flex: 1,
    fontSize: fontSize.sm ?? 14,
    color: colors.text || "#0F172A",
    fontWeight: "500",
  },
  timeInputsRow: {
    flexDirection: "row",
    gap: 12,
  },
  timeCard: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.background || "#F8FAFC",
    borderWidth: 1,
    borderColor: colors.border || "#F1F5F9",
    borderRadius: radius.lg ?? 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  timeCardLabel: {
    fontSize: fontSize.xxs ?? 11,
    fontWeight: "700",
    color: colors.textSecondary || "#64748B",
  },
  timeCardInput: {
    fontSize: fontSize.md ?? 16,
    fontWeight: "800",
    color: colors.text || "#0F172A",
    marginTop: 2,
    padding: 0,
  },
  durationsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  durChip: {
    flex: 1,
    backgroundColor: colors.background || "#F8FAFC",
    paddingVertical: 10,
    borderRadius: radius.md ?? 12,
    alignItems: "center",
  },
  activeDurChip: {
    backgroundColor: colors.primary || "#4F46E5",
  },
  durChipText: {
    fontSize: fontSize.xs ?? 12,
    fontWeight: "700",
    color: colors.textSecondary || "#475569",
  },
  activeDurChipText: {
    color: palette.white,
  },
  priorityRow: {
    flexDirection: "row",
    gap: 10,
  },
  priorityBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background || "#F8FAFC",
    paddingVertical: 12,
    borderRadius: radius.md ?? 12,
    gap: 8,
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  priorityText: {
    fontSize: fontSize.xs ?? 13,
    fontWeight: "700",
    color: colors.textSecondary || "#475569",
  },
  activePriorityNormal: {
    backgroundColor: "#E2E8F0",
  },
  activePriorityMedia: {
    backgroundColor: "#FEF3C7",
  },
  activePriorityAlta: {
    backgroundColor: "#FFEDD5",
  },
  activePriorityText: {
    color: colors.text || "#0F172A",
  },
  footerContainer: {
    marginTop: spacing.xs ?? 12,
    gap: 10,
  },
  btnCrear: {
    backgroundColor: colors.primary || "#4F46E5",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: radius.full ?? 20,
    gap: 8,
    shadowColor: colors.primary || "#4F46E5",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  btnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  btnDisabled: {
    backgroundColor: palette.neutral?.[400] || "#94A3B8",
  },
  btnCrearText: {
    color: palette.white,
    fontSize: fontSize.sm ?? 15,
    fontWeight: "800",
  },
  btnBorrador: {
    alignItems: "center",
    paddingVertical: 4,
  },
  btnBorradorText: {
    fontSize: fontSize.xs ?? 12,
    fontWeight: "700",
    color: colors.textSecondary || "#64748B",
  },
});
