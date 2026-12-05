// =============================================================================
// A2UI · cómo se dibuja cada componente del catálogo
// =============================================================================
// Un "presenter" es el ADAPTADOR entre un nombre del catálogo y un componente
// de la app. Recibe las propiedades que pidió el agente y devuelve lo que se
// dibuja. El agente decide QUÉ mostrar; aquí se decide CÓMO se ve.
//
// Cada presenter recibe:
//   props             el componente tal como llegó ({ id, component, ...props })
//   resolve(v)        convierte un valor o { "@path" } en el valor final
//   renderChildren(c) dibuja los hijos (lista fija de ids o plantilla)
//   dispatch(action)  avisa que el usuario disparó una acción
// =============================================================================

import { useContext } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { colors, palette, radius, spacing, fontSize } from "../theme";
import {
  STATUS,
  selectAllBlocks,
  selectTotalFocusSeconds,
} from "../store/scheduleSlice";
import { A2UIHostContext } from "./host-context";
import { toText } from "./protocol";

// ---------- Básicos ----------

function A2Text({ props, resolve }) {
  return <Text style={styles.text}>{toText(resolve(props.text))}</Text>;
}

function A2Column({ props, renderChildren }) {
  return <View style={styles.column}>{renderChildren(props.children)}</View>;
}

function A2Row({ props, renderChildren }) {
  return <View style={styles.row}>{renderChildren(props.children)}</View>;
}

function A2Divider() {
  return <View style={styles.divider} />;
}

function A2Button({ props, resolve, dispatch }) {
  return (
    <Pressable
      onPress={() => dispatch(props.action)}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      accessibilityRole="button"
    >
      <Text style={styles.buttonLabel}>{toText(resolve(props.label))}</Text>
    </Pressable>
  );
}

function A2Subtitle({ props, resolve }) {
  return <Text style={styles.subtitle}>{toText(resolve(props.text))}</Text>;
}

// ---------- Propios de Stuhbit ----------

// El agente puede inventar un id. La app no confía: si no existe, lo dice.
function Missing({ label }) {
  return <Text style={styles.missing}>{label}</Text>;
}

const ESTADOS = {
  [STATUS.PENDIENTE]: {
    label: "Pendiente",
    color: palette.neutral[500],
    bg: palette.neutral[100],
  },
  [STATUS.EN_CURSO]: {
    label: "En curso",
    color: palette.primary[700],
    bg: palette.primary[50],
  },
  [STATUS.COMPLETADO]: {
    label: "Completado",
    color: palette.secondary[700],
    bg: palette.secondary[50],
  },
};

function A2BlockCard({ props, resolve, dispatch }) {
  const { blocks } = useContext(A2UIHostContext);
  const blockId = toText(resolve(props.blockId));
  const block = blocks.find((item) => item.id === blockId);
  if (!block) return <Missing label={`Bloque no disponible (${blockId})`} />;

  const estado = ESTADOS[block.status] ?? ESTADOS[STATUS.PENDIENTE];
  return (
    <Pressable
      onPress={() =>
        dispatch({
          event: { name: "openBlock", context: { blockId: block.id } },
        })
      }
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      accessibilityRole="button"
    >
      <View style={[styles.cardBar, { backgroundColor: estado.color }]} />
      <View style={styles.cardBody}>
        <Text numberOfLines={1} style={styles.cardTitle}>
          {block.title}
        </Text>
        <Text numberOfLines={1} style={styles.cardMeta}>
          {[block.course, block.day, `${block.startTime} - ${block.endTime}`]
            .filter(Boolean)
            .join(" · ")}
        </Text>
      </View>
      <View style={[styles.badge, { backgroundColor: estado.bg }]}>
        <Text style={[styles.badgeText, { color: estado.color }]}>
          {estado.label}
        </Text>
      </View>
    </Pressable>
  );
}

function A2NoteCard({ props, resolve, dispatch }) {
  const { notes } = useContext(A2UIHostContext);
  const noteId = toText(resolve(props.noteId));
  const note = notes.find((item) => item.id === noteId);
  if (!note) return <Missing label={`Apunte no disponible (${noteId})`} />;

  const curso = note.courses?.name || note.course || "General";
  return (
    <Pressable
      onPress={() =>
        dispatch({ event: { name: "openNote", context: { noteId: note.id } } })
      }
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      accessibilityRole="button"
    >
      <View style={[styles.cardBar, { backgroundColor: colors.primary }]} />
      <View style={styles.cardBody}>
        <Text numberOfLines={1} style={styles.cardTitle}>
          {note.title}
        </Text>
        <Text numberOfLines={1} style={styles.cardMeta}>
          {curso}
        </Text>
      </View>
      <View style={[styles.badge, { backgroundColor: palette.primary[50] }]}>
        <Text style={[styles.badgeText, { color: palette.primary[700] }]}>
          {note.file_type || "NOTA"}
        </Text>
      </View>
    </Pressable>
  );
}

// Los números salen de Redux, no del modelo: no puede inventar el progreso.
function A2ProgressSummary() {
  const blocks = useSelector(selectAllBlocks);
  const focusSeconds = useSelector(selectTotalFocusSeconds);
  const cuenta = (status) => blocks.filter((b) => b.status === status).length;
  const minutos = Math.floor(focusSeconds / 60);
  const tiempo =
    minutos >= 60
      ? `${Math.floor(minutos / 60)} h ${minutos % 60} min`
      : `${minutos} min`;

  const items = [
    {
      label: "Completados",
      value: cuenta(STATUS.COMPLETADO),
      icon: "checkmark-circle-outline",
    },
    {
      label: "En curso",
      value: cuenta(STATUS.EN_CURSO),
      icon: "play-circle-outline",
    },
    {
      label: "Pendientes",
      value: cuenta(STATUS.PENDIENTE),
      icon: "ellipse-outline",
    },
    { label: "Enfocado", value: tiempo, icon: "timer-outline" },
  ];

  return (
    <View style={styles.summary}>
      {items.map((item) => (
        <View key={item.label} style={styles.summaryItem}>
          <Ionicons name={item.icon} size={18} color={colors.primary} />
          <Text style={styles.summaryValue}>{item.value}</Text>
          <Text style={styles.summaryLabel}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
}

// nombre del catálogo -> componente que lo dibuja
export const presenters = {
  Text: A2Text,
  Column: A2Column,
  Row: A2Row,
  Divider: A2Divider,
  Button: A2Button,
  Subtitle: A2Subtitle,
  BlockCard: A2BlockCard,
  NoteCard: A2NoteCard,
  ProgressSummary: A2ProgressSummary,
};

const styles = StyleSheet.create({
  text: { fontSize: fontSize.xs + 1, lineHeight: 18, color: colors.text },
  subtitle: { fontSize: fontSize.sm, fontWeight: "700", color: colors.text },
  missing: {
    fontSize: fontSize.xs,
    fontStyle: "italic",
    color: colors.textSecondary,
  },
  column: { gap: spacing.sm },
  row: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  divider: {
    height: StyleSheet.hairlineWidth,
    alignSelf: "stretch",
    backgroundColor: colors.border,
  },
  button: {
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.background,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  buttonLabel: {
    fontSize: fontSize.xs,
    fontWeight: "600",
    color: colors.primary,
  },
  pressed: { opacity: 0.6 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingRight: spacing.sm,
    overflow: "hidden",
  },
  cardBar: { width: 4, alignSelf: "stretch" },
  cardBody: { flex: 1, paddingVertical: 10 },
  cardTitle: {
    fontSize: fontSize.xs + 1,
    fontWeight: "600",
    color: colors.text,
  },
  cardMeta: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  badgeText: { fontSize: 10, fontWeight: "700" },
  summary: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  summaryItem: {
    flexGrow: 1,
    minWidth: 90,
    alignItems: "center",
    gap: 2,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryValue: {
    fontSize: fontSize.sm,
    fontWeight: "700",
    color: colors.text,
  },
  summaryLabel: { fontSize: 10, color: colors.textSecondary },
});
