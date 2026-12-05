// src/screens/ScheduleBlockModal.js
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Platform,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useDispatch } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { addBlock } from "../store/scheduleSlice.js";
import { insertBloqueRemoto, fetchMisCursos } from "../services/scheduleApi.js";
import { colors, palette, spacing, fontSize, radius } from "../theme";
import {
  blockSchema,
  blockVacio,
  DIAS_SEMANA,
  NIVELES_PRIORIDAD,
} from "../schemas/blockSchema.js";
import { diaDeHoy } from "../a2ui/fecha.js";
import FormField from "../components/FormField.js";
import KeyboardAvoid from "../components/KeyboardAvoid.js";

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

const PRIORIDAD_UI = {
  Normal: { dot: "#6B7280", activo: "activePriorityNormal" },
  Media: { dot: "#F59E0B", activo: "activePriorityMedia" },
  Alta: { dot: "#D97706", activo: "activePriorityAlta" },
};

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

function calcularHoraFin(horaInicio = "08:00", duracionMinutos = 60) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(horaInicio.trim());
  if (!match) return null;

  const horas = Number(match[1]);
  const minutos = Number(match[2]);
  if (horas > 23 || minutos > 59) return null;

  // Si cruza la medianoche no hay hora de fin válida el mismo día.
  const total = horas * 60 + minutos + duracionMinutos;
  if (total >= 24 * 60) return "23:59";

  const finHoras = String(Math.floor(total / 60)).padStart(2, "0");
  const finMinutos = String(total % 60).padStart(2, "0");
  return `${finHoras}:${finMinutos}`;
}

function avisar(titulo, mensaje) {
  if (Platform.OS === "web") window.alert(mensaje);
  else Alert.alert(titulo, mensaje);
}

export default function ScheduleBlockModal({ visible, onClose }) {
  const dispatch = useDispatch();
  const navigation = useNavigation();

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(blockSchema),
    defaultValues: { ...blockVacio, dia: diaDeHoy() },
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  const notasRef = useRef(null);
  const [duracion, setDuracion] = useState(DURACIONES[1]); // por defecto 1h
  const [listaCursos, setListaCursos] = useState([]);
  const [cargandoCursos, setCargandoCursos] = useState(false);

  const horaInicio = watch("horaInicio");
  const horaFin = watch("horaFin");

  // La hora de fin sigue a la duración elegida, salvo que el usuario la haya
  // editado a mano (entonces ya no coincide con inicio + duración).
  const inicioPrevio = useRef(horaInicio);
  useEffect(() => {
    const previo = inicioPrevio.current;
    inicioPrevio.current = horaInicio;
    if (!duracion || !TIME_REGEX.test(horaInicio)) return;

    const seguiaLaDuracion =
      previo === horaInicio ||
      calcularHoraFin(previo, duracion.minutes) === horaFin;
    if (!seguiaLaDuracion) return;

    const nuevoFin = calcularHoraFin(horaInicio, duracion.minutes);
    if (nuevoFin && nuevoFin !== horaFin) {
      setValue("horaFin", nuevoFin, { shouldValidate: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [horaInicio, duracion]);

  // Cierre seguro (soporta invocación como Modal o como Pantalla)
  const cerrarModalOScreen = () => {
    if (typeof onClose === "function") {
      onClose();
    } else if (navigation && typeof navigation.goBack === "function") {
      navigation.goBack();
    }
  };

  useEffect(() => {
    if (visible !== false) cargarCursosDinamicos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const cargarCursosDinamicos = async () => {
    try {
      setCargandoCursos(true);
      const cursosBD = await fetchMisCursos();
      setListaCursos(cursosBD);
      setValue("cursoId", cursosBD.length > 0 ? String(cursosBD[0].id) : "");
    } catch (err) {
      console.error("Error al cargar lista de cursos:", err);
    } finally {
      setCargandoCursos(false);
    }
  };

  // Solo se ejecuta con datos que ya pasaron el esquema de Zod.
  const onSubmit = async (datos) => {
    const curso = listaCursos.find((c) => String(c.id) === datos.cursoId);
    if (!curso) {
      avisar("Asignatura requerida", "Debes seleccionar una asignatura.");
      return;
    }

    try {
      const tipo = datos.prioridad === "Alta" ? "examen" : "estudio";

      const bloqueRemoto = await insertBloqueRemoto({
        titulo: datos.titulo,
        curso: curso.code || curso.name,
        course_id: curso.id,
        dia: datos.dia,
        horaInicio: datos.horaInicio,
        horaFin: datos.horaFin,
        notes: datos.notas || "",
        type: tipo,
        status: "pendiente",
      });

      // El servicio remoto no devuelve type ni courseId: los conservamos aquí.
      dispatch(addBlock({ ...bloqueRemoto, type: tipo, courseId: curso.id }));

      reset({ ...blockVacio, dia: diaDeHoy(), cursoId: String(curso.id) });
      setDuracion(DURACIONES[1]);
      cerrarModalOScreen();
    } catch (err) {
      console.error("Error al crear bloque:", err);
      avisar("Error", err.message || "No se pudo crear el bloque de estudio.");
    }
  };

  const handleIrASincronizar = () => {
    cerrarModalOScreen();
    navigation.navigate("SyncCalendar");
  };

  return (
    <View style={styles.backdrop}>
      <KeyboardAvoid style={styles.avoid}>
        <View style={styles.modalCard}>
          <View style={styles.handleBar} />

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
            keyboardShouldPersistTaps="handled"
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
              <Controller
                control={control}
                name="cursoId"
                render={({
                  field: { value, onChange },
                  fieldState: { error },
                }) => (
                  <View>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.pillsScroll}
                      keyboardShouldPersistTaps="handled"
                    >
                      {listaCursos.map((curso, index) => {
                        const isSelected = value === String(curso.id);
                        const dotColor = COLOR_DOTS[index % COLOR_DOTS.length];
                        return (
                          <Pressable
                            key={curso.id}
                            style={[
                              styles.materiaPill,
                              isSelected && styles.activeMateriaPill,
                            ]}
                            onPress={() => onChange(String(curso.id))}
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
                    {error?.message ? (
                      <Text style={styles.errorText} accessibilityRole="alert">
                        {error.message}
                      </Text>
                    ) : null}
                  </View>
                )}
              />
            )}

            {/* 2. Título o Meta del Bloque */}
            <FormField
              control={control}
              name="titulo"
              label="Título o Meta del Bloque"
              icon="create-outline"
              placeholder="Derivadas Parciales y Guía 4"
              returnKeyType="next"
              maxLength={60}
            />

            {/* 3. Día */}
            <Text style={styles.fieldLabel}>Día</Text>
            <Controller
              control={control}
              name="dia"
              render={({
                field: { value, onChange },
                fieldState: { error },
              }) => (
                <View>
                  <View style={styles.diasRow}>
                    {DIAS_SEMANA.map((dia) => {
                      const activo = value === dia;
                      return (
                        <Pressable
                          key={dia}
                          style={[
                            styles.diaChip,
                            activo && styles.activeDurChip,
                          ]}
                          onPress={() => onChange(dia)}
                        >
                          <Text
                            style={[
                              styles.durChipText,
                              activo && styles.activeDurChipText,
                            ]}
                          >
                            {dia.slice(0, 3)}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                  {error?.message ? (
                    <Text style={styles.errorText} accessibilityRole="alert">
                      {error.message}
                    </Text>
                  ) : null}
                </View>
              )}
            />

            {/* 4. Horario & Duración Estimada */}
            <Text style={styles.fieldLabel}>Horario & Duración Estimada</Text>
            <View style={styles.timeInputsRow}>
              <View style={styles.timeField}>
                <FormField
                  control={control}
                  name="horaInicio"
                  label="Inicio"
                  icon="time-outline"
                  placeholder="HH:MM"
                  maxLength={5}
                  returnKeyType="next"
                />
              </View>
              <View style={styles.timeField}>
                <FormField
                  control={control}
                  name="horaFin"
                  label="Fin previsto"
                  icon="refresh-outline"
                  placeholder="HH:MM"
                  maxLength={5}
                  returnKeyType="next"
                  onSubmitEditing={() => notasRef.current?.focus()}
                />
              </View>
            </View>

            <View style={styles.durationsRow}>
              {DURACIONES.map((durItem) => {
                const isAct = duracion?.id === durItem.id;
                return (
                  <Pressable
                    key={durItem.id}
                    style={[styles.durChip, isAct && styles.activeDurChip]}
                    onPress={() => {
                      setDuracion(durItem);
                      const fin = calcularHoraFin(horaInicio, durItem.minutes);
                      if (fin) {
                        setValue("horaFin", fin, { shouldValidate: true });
                      }
                    }}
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

            {/* 5. Nivel de Prioridad */}
            <Text style={styles.fieldLabel}>Nivel de Prioridad</Text>
            <Controller
              control={control}
              name="prioridad"
              render={({ field: { value, onChange } }) => (
                <View style={styles.priorityRow}>
                  {NIVELES_PRIORIDAD.map((nivel) => {
                    const ui = PRIORIDAD_UI[nivel];
                    const activo = value === nivel;
                    return (
                      <Pressable
                        key={nivel}
                        style={[
                          styles.priorityBtn,
                          activo && styles[ui.activo],
                        ]}
                        onPress={() => onChange(nivel)}
                      >
                        <View
                          style={[
                            styles.priorityDot,
                            { backgroundColor: ui.dot },
                          ]}
                        />
                        <Text
                          style={[
                            styles.priorityText,
                            activo && styles.activePriorityText,
                          ]}
                        >
                          {nivel}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            />

            {/* 6. Notas */}
            <FormField
              ref={notasRef}
              control={control}
              name="notas"
              label="Notas (opcional)"
              placeholder="Capítulos, ejercicios, recordatorios..."
              multiline
              numberOfLines={3}
              maxLength={200}
            />
          </ScrollView>

          <View style={styles.footerContainer}>
            <Pressable
              style={({ pressed }) => [
                styles.btnCrear,
                pressed && styles.btnPressed,
                isSubmitting && styles.btnDisabled,
              ]}
              onPress={handleSubmit(onSubmit)}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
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
              <Text style={styles.btnBorradorText}>Cancelar</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoid>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.4)",
    justifyContent: "flex-end",
  },
  avoid: {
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
  errorText: {
    fontSize: fontSize.xs ?? 12,
    color: colors.danger,
    marginTop: 2,
  },
  diasRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  diaChip: {
    backgroundColor: colors.background || "#F8FAFC",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: radius.md ?? 12,
  },
  timeField: {
    flex: 1,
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
