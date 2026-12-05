// src/screens/BlockDetailScreen.js
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import { useNavigation, useRoute } from "@react-navigation/native";

import {
  deleteBlock,
  selectBlockById,
  updateBlock,
} from "../store/scheduleSlice.js";
import { eliminarBloqueRemoto } from "../services/scheduleApi.js";
import { colors, palette, spacing, fontSize, radius } from "../theme";
import { ScreenLayout } from "../components/templates/ScreenLayout.js";
import { FocusModeSelectorCard } from "../components/organisms/FocusModeSelectorCard.js";

export default function BlockDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useDispatch();

  // 1. Extraer ID enviado en la navegación (soporta id directo o dentro de param block)
  const { id: paramId, block: paramBlock } = route.params || {};
  const targetId = paramId || paramBlock?.id;

  // 2. Obtener bloque desde el store de Redux
  const block = useSelector(selectBlockById(targetId));

  // 3. Estado del modo de técnica sincronizado con el bloque
  const [selectedMode, setSelectedMode] = useState(
    block?.focusMode || "pomodoro",
  );

  useEffect(() => {
    if (block?.focusMode) {
      setSelectedMode(block.focusMode);
    }
  }, [block?.focusMode]);

  const irAEnfoque = (params) => {
    navigation.popTo("Main", {
      screen: "EnfoqueTab",
      params: { screen: "Enfoque", params },
    });
  };

  const handleStartBlockSession = (modeObj, minutes) => {
    const blockId = block?.id || targetId;
    if (!blockId) return;

    dispatch(updateBlock({ id: blockId, focusMode: modeObj.id }));
    irAEnfoque({ id: blockId, mode: modeObj.id, minutes });
  };

  // Lógica centralizada para ejecutar la eliminación
  const ejecutarEliminacion = async () => {
    try {
      if (__DEV__) console.log("🗑️ Iniciando borrado para el ID:", targetId);

      if (targetId) {
        await eliminarBloqueRemoto(targetId);
      }

      dispatch(deleteBlock(targetId));
      if (__DEV__) console.log("✅ Bloque eliminado exitosamente de Redux");

      navigation.goBack();
    } catch (err) {
      console.error("❌ Error al eliminar el bloque:", err);
      const msg = err.message || "No se pudo eliminar el bloque de estudio.";

      if (Platform.OS === "web") {
        window.alert(`Error: ${msg}`);
      } else {
        Alert.alert("Error", msg);
      }
    }
  };

  const handleEliminarBloque = () => {
    if (!targetId) {
      const msg = "No se encontró el identificador del bloque.";
      Platform.OS === "web" ? window.alert(msg) : Alert.alert("Error", msg);
      return;
    }

    const mensajeConfirmacion =
      "¿Estás seguro de que deseas eliminar este bloque de estudio?";

    if (Platform.OS === "web") {
      const confirmado = window.confirm(mensajeConfirmacion);
      if (confirmado) {
        ejecutarEliminacion();
      }
    } else {
      Alert.alert("Eliminar Bloque", mensajeConfirmacion, [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: ejecutarEliminacion,
        },
      ]);
    }
  };

  if (!block) {
    return (
      <ScreenLayout>
        <View style={styles.centerContainer}>
          <Text style={styles.notFoundText}>
            El bloque no existe o fue eliminado.
          </Text>
        </View>
      </ScreenLayout>
    );
  }

  return (
    <ScreenLayout scrollable={true}>
      <View style={styles.container}>
        {/* Card de Encabezado del Bloque */}
        <View style={styles.headerCard}>
          <Text style={styles.title}>{block.title}</Text>
          <View style={styles.badgeRow}>
            <View style={styles.courseBadge}>
              <Text style={styles.courseBadgeText}>
                {block.course || block.courseCode || "General"}
              </Text>
            </View>
            <Text style={styles.dayText}>{block.day}</Text>
          </View>
        </View>

        {/* Card de Información Detallada */}
        <View style={styles.detailCard}>
          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={18} color={colors.primary} />
            <Text style={styles.infoText}>
              {block.startTime || block.start_time} –{" "}
              {block.endTime || block.end_time}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons
              name="document-text-outline"
              size={18}
              color={palette.neutral[500]}
            />
            <Text style={styles.infoText}>
              {block.notes || "Sin notas registradas para este bloque."}
            </Text>
          </View>
        </View>

        {/* Selector de Modo de Enfoque */}
        <FocusModeSelectorCard
          selectedMode={selectedMode}
          onSelectMode={setSelectedMode}
          onStartSession={handleStartBlockSession}
          onCustomize={() => irAEnfoque(undefined)}
          style={{ marginBottom: 4 }}
        />

        {/* Botón Secundario: Eliminar Bloque */}
        <Pressable
          style={({ pressed }) => [
            styles.btnEliminar,
            pressed && styles.btnPressed,
          ]}
          onPress={handleEliminarBloque}
        >
          <Ionicons name="trash-outline" size={18} color="#EF4444" />
          <Text style={styles.btnEliminarText}>Eliminar Bloque</Text>
        </Pressable>
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.md ?? 16,
    gap: 14,
  },
  centerContainer: {
    paddingVertical: 60,
    alignItems: "center",
  },
  notFoundText: {
    fontSize: fontSize.sm ?? 14,
    color: colors.textSecondary,
  },
  headerCard: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: radius.lg ?? 16,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  title: {
    fontSize: fontSize.xl ?? 20,
    fontWeight: "800",
    color: colors.text,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  courseBadge: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.xs ?? 4,
  },
  courseBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.primary,
  },
  dayText: {
    fontSize: fontSize.xs ?? 12,
    color: colors.textSecondary,
    fontWeight: "600",
  },
  detailCard: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: radius.lg ?? 16,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  infoText: {
    fontSize: fontSize.xs ?? 13,
    color: colors.text,
    fontWeight: "600",
  },
  btnEliminar: {
    backgroundColor: "#FEE2E2",
    borderWidth: 1,
    borderColor: "#FCA5A5",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: radius.md ?? 12,
    gap: 8,
  },
  btnPressed: {
    opacity: 0.85,
  },
  btnEliminarText: {
    color: "#EF4444",
    fontWeight: "700",
    fontSize: fontSize.sm ?? 14,
  },
});
