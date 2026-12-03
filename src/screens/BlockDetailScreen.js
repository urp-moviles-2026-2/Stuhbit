import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { useSelector, useDispatch } from "react-redux";
import { useNavigation, useRoute } from "@react-navigation/native";

import { colors, palette, radius, spacing, fontSize } from "../theme";
import { selectAllBlocks, toggleBlockStatus } from "../store/scheduleSlice";

export default function BlockDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useDispatch();

  const blockId = route.params?.id;
  const blocks = useSelector(selectAllBlocks);

  // Muestra fallback si no hay datos cargados de AsyncStorage
  const fallbackBlock = {
    id: "b1",
    nombre: "Sistemas Móviles – Lab",
    curso: "Sistemas Móviles",
    codigoCurso: "SIS-402",
    descripcion:
      "Implementación de navegación modular, estado global de bloques con Redux Toolkit y pruebas del temporizador Pomodoro.",
    horaInicio: "08:00",
    horaFin: "10:00",
    duracionText: "1h 30m",
    status: "pendiente",
    prioridad: "Alta",
    ubicacion: "Cubículo 04",
    etiqueta: "#ProyectoFinal",
    progreso: 55,
    progresoTexto: "50m / 1h 30m (55%)",
    pomodoroConfig: "Pomodoro 25 / 5 min",
    sonidoAmbiental: "Lluvia suave activa",
    apunteVinculado: {
      titulo: "Arquitectura BCE & State Machines",
      meta: "PDF · 8 páginas · Actualizado hoy",
    },
  };

  const foundBlock = blocks.find((b) => b.id === blockId);
  const block = foundBlock
    ? {
        ...fallbackBlock,
        ...foundBlock,
        nombre: foundBlock.nombre || foundBlock.title || fallbackBlock.nombre,
        descripcion:
          foundBlock.descripcion ||
          foundBlock.description ||
          fallbackBlock.descripcion,
        horaInicio: foundBlock.horaInicio || foundBlock.startTime || "08:00",
        horaFin: foundBlock.horaFin || foundBlock.endTime || "10:00",
        codigoCurso:
          foundBlock.codigoCurso || foundBlock.courseCode || "SIS-402",
        ubicacion: foundBlock.ubicacion || foundBlock.location || "Cubículo 04",
      }
    : fallbackBlock;

  const isCompleted = block.status === "completado";

  const handleToggleStatus = () => {
    if (blockId) {
      dispatch(toggleBlockStatus(blockId));
    }
    Alert.alert(
      "Estado Actualizado",
      "El estado del bloque ha sido modificado.",
    );
  };

  const handleAbrirPomodoro = () => {
    navigation.navigate("EnfoqueTab", { id: block.id, title: block.nombre });
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Card Principal con Metadatos del Bloque */}
        <View style={styles.mainCard}>
          {/* Fila de Chips Superiores */}
          <View style={styles.tagsRow}>
            <View
              style={[
                styles.statusBadge,
                isCompleted
                  ? styles.statusCompleted
                  : block.status === "en_curso"
                    ? styles.statusEnCurso
                    : styles.statusPendiente,
              ]}
            >
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor: isCompleted
                      ? "#059669"
                      : block.status === "en_curso"
                        ? colors.primary
                        : colors.textSecondary,
                  },
                ]}
              />
              <Text
                style={[
                  styles.statusText,
                  {
                    color: isCompleted
                      ? "#047857"
                      : block.status === "en_curso"
                        ? colors.primary
                        : colors.textSecondary,
                  },
                ]}
              >
                {isCompleted
                  ? "Completado"
                  : block.status === "en_curso"
                    ? "En curso"
                    : "Pendiente"}
              </Text>
            </View>

            <View style={styles.priorityBadge}>
              <Ionicons name="flag-outline" size={13} color="#B45309" />
              <Text style={styles.priorityText}>
                Prioridad {block.prioridad || "Alta"}
              </Text>
            </View>

            <View style={styles.courseBadge}>
              <Text style={styles.courseBadgeText}>{block.codigoCurso}</Text>
            </View>
          </View>

          {/* Título y Descripción */}
          <Text style={styles.title}>{block.nombre}</Text>
          <Text style={styles.description}>{block.descripcion}</Text>

          {/* Horario y Ubicación */}
          <View style={styles.timeSection}>
            <View style={styles.timeRow}>
              <Ionicons name="time-outline" size={16} color={colors.primary} />
              <Text style={styles.timeText}>
                Jueves, 12 de Nov · {block.horaInicio} – {block.horaFin}
              </Text>
              <View style={styles.durationPill}>
                <Text style={styles.durationText}>
                  {block.duracionText || "1h 30m"}
                </Text>
              </View>
            </View>

            <View style={styles.metaPillsRow}>
              {block.ubicacion ? (
                <View style={styles.metaPill}>
                  <Ionicons
                    name="business-outline"
                    size={13}
                    color={colors.textSecondary}
                  />
                  <Text style={styles.metaPillText}>{block.ubicacion}</Text>
                </View>
              ) : null}

              {block.etiqueta ? (
                <View style={[styles.metaPill, styles.tagPill]}>
                  <Ionicons
                    name="code-slash-outline"
                    size={13}
                    color={colors.primary}
                  />
                  <Text
                    style={[
                      styles.metaPillText,
                      { color: colors.primary, fontWeight: "700" },
                    ]}
                  >
                    {block.etiqueta}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          {/* Barra de Progreso */}
          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressTitle}>Progreso de sesión</Text>
              <Text style={styles.progressValue}>
                {block.progresoTexto || "50m / 1h 30m (55%)"}
              </Text>
            </View>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${block.progreso || 55}%` },
                ]}
              />
            </View>
          </View>
        </View>

        {/* Card de Configuración Pomodoro */}
        <View style={styles.cardSection}>
          <View style={styles.pomodoroIconBox}>
            <Ionicons name="headset-outline" size={20} color={colors.primary} />
          </View>
          <View style={styles.cardSectionContent}>
            <Text style={styles.cardSectionTitle}>
              {block.pomodoroConfig || "Pomodoro 25 / 5 min"}
            </Text>
            <Text style={styles.cardSectionSub}>
              Sonido ambiental: {block.sonidoAmbiental || "Lluvia suave activa"}
            </Text>
          </View>
          <View style={styles.readyBadge}>
            <Text style={styles.readyBadgeText}>Listo</Text>
          </View>
        </View>

        {/* Card de Apuntes Vinculados */}
        <View style={styles.cardContainer}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.sectionHeaderTitle}>Apuntes vinculados</Text>
            <Text style={styles.sectionHeaderCount}>1 archivo</Text>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.fileCard,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.fileIconBox}>
              <Ionicons
                name="document-text-outline"
                size={20}
                color={colors.primary}
              />
            </View>
            <View style={styles.fileContent}>
              <Text style={styles.fileTitle}>
                {block.apunteVinculado.titulo}
              </Text>
              <Text style={styles.fileSub}>{block.apunteVinculado.meta}</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={palette.neutral[400]}
            />
          </Pressable>
        </View>
      </ScrollView>

      {/* Footer Fijo con Botones de Acción */}
      <View style={styles.footerBar}>
        <Pressable
          style={[styles.btnOutline, isCompleted && styles.btnCompletedActive]}
          onPress={handleToggleStatus}
        >
          <Ionicons
            name={isCompleted ? "checkmark-circle" : "checkmark-circle-outline"}
            size={18}
            color={isCompleted ? "#047857" : "#059669"}
          />
          <Text
            style={[styles.btnOutlineText, isCompleted && { color: "#047857" }]}
          >
            {isCompleted ? "Completado" : "Completar"}
          </Text>
        </Pressable>

        <Pressable style={styles.btnPrimary} onPress={handleAbrirPomodoro}>
          <Ionicons name="timer-outline" size={18} color="#FFFFFF" />
          <Text style={styles.btnPrimaryText}>Abrir Pomodoro</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  container: {
    paddingHorizontal: spacing.md,
    paddingBottom: 90,
    paddingTop: spacing.md,
  },

  mainCard: {
    backgroundColor: colors.surface,
    padding: 18,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 14,
  },
  tagsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  statusEnCurso: { backgroundColor: "#EEF2FF" },
  statusCompleted: { backgroundColor: "#ECFDF5" },
  statusPendiente: { backgroundColor: palette.neutral[100] },
  dot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 11, fontWeight: "700" },

  priorityBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  priorityText: { fontSize: 11, fontWeight: "700", color: "#B45309" },

  courseBadge: {
    backgroundColor: palette.neutral[100],
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.md,
    marginLeft: "auto",
  },
  courseBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.textSecondary,
  },

  title: {
    fontSize: fontSize.md,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 6,
  },
  description: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    lineHeight: 18,
    marginBottom: 16,
  },

  timeSection: {
    borderTopWidth: 1,
    borderColor: palette.neutral[100],
    paddingTop: 14,
    gap: 10,
  },
  timeRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  timeText: { fontSize: 12, fontWeight: "700", color: colors.text },
  durationPill: {
    backgroundColor: palette.primary[50],
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.xs,
    marginLeft: "auto",
  },
  durationText: { fontSize: 11, fontWeight: "700", color: colors.primary },

  metaPillsRow: { flexDirection: "row", gap: 8 },
  metaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: palette.neutral[100],
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.md,
  },
  tagPill: { backgroundColor: palette.primary[50] },
  metaPillText: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: "600",
  },

  progressSection: { marginTop: 16 },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  progressTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.textSecondary,
  },
  progressValue: { fontSize: 11, fontWeight: "700", color: colors.primary },
  progressBarBg: {
    height: 6,
    backgroundColor: palette.neutral[100],
    borderRadius: 3,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: colors.primary,
    borderRadius: 3,
  },

  cardSection: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    padding: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 14,
  },
  pomodoroIconBox: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: palette.primary[50],
    alignItems: "center",
    justifyContent: "center",
  },
  cardSectionContent: { flex: 1, marginLeft: 12 },
  cardSectionTitle: {
    fontSize: fontSize.xs,
    fontWeight: "700",
    color: colors.text,
  },
  cardSectionSub: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  readyBadge: {
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  readyBadgeText: { fontSize: 10, fontWeight: "700", color: "#047857" },

  cardContainer: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionHeaderTitle: {
    fontSize: fontSize.xs,
    fontWeight: "700",
    color: colors.text,
  },
  sectionHeaderCount: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.primary,
  },

  fileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.background,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: { opacity: 0.8 },
  fileIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: palette.primary[50],
    alignItems: "center",
    justifyContent: "center",
  },
  fileContent: { flex: 1, marginLeft: 10 },
  fileTitle: { fontSize: fontSize.xs, fontWeight: "700", color: colors.text },
  fileSub: { fontSize: 10, color: colors.textSecondary, marginTop: 2 },

  footerBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    gap: 12,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  btnOutline: {
    flex: 1,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    borderRadius: 9999,
  },
  btnCompletedActive: { backgroundColor: "#D1FAE5" },
  btnOutlineText: {
    fontSize: fontSize.xs,
    fontWeight: "700",
    color: "#047857",
  },
  btnPrimary: {
    flex: 1.3,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 9999,
  },
  btnPrimaryText: {
    fontSize: fontSize.xs,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
