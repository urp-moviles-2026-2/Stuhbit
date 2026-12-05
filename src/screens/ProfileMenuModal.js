// src/screens/ProfileMenuModal.js
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TouchableWithoutFeedback,
  Alert,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { colors, palette, radius, spacing, fontSize } from "../theme";
import { useSesion } from "../context/SesionContext";
import { useCerrarSesion } from "../hooks/useCerrarSesion";

import { captureException, captureMessage } from "../utils/sentry.js";

export default function ProfileMenuModal() {
  const navigation = useNavigation();
  const { usuario } = useSesion();

  // usnado el hook cerrarSesion del contexto de sesión
  const cerrarSesion = useCerrarSesion();

  const nombreUsuario = usuario?.nombre || "Francisco Requena";
  const correoUsuario = usuario?.correo || "francisco.requena@urp.edu.pe";

  const navigateTo = (screenName) => {
    navigation.goBack();
    navigation.navigate(screenName);
  };

  const ejecutarCierreSesion = async () => {
    try {
      await cerrarSesion();
    } catch (error) {
      captureException(error, {
        tags: { action: "cerrar_sesion_profile_menu_modal" },
      });
      console.error("Error al cerrar sesión:", error);
    }
  };

  const handleCerrarSesion = () => {
    if (Platform.OS === "web") {
      // En Web usamos confirm nativo del navegador
      const confirmado = window.confirm(
        "¿Estás seguro de que deseas salir de tu cuenta?",
      );
      if (confirmado) {
        ejecutarCierreSesion();
      }
    } else {
      // En iOS / Android usamos Alert de React Native
      Alert.alert(
        "Cerrar Sesión",
        "¿Estás seguro de que deseas salir de tu cuenta?",
        [
          { text: "Cancelar", style: "cancel" },
          {
            text: "Cerrar Sesión",
            style: "destructive",
            onPress: ejecutarCierreSesion,
          },
        ],
      );
    }
  };

  return (
    <View style={styles.overlay}>
      <TouchableWithoutFeedback onPress={() => navigation.goBack()}>
        <View style={styles.backdrop} />
      </TouchableWithoutFeedback>

      <View style={styles.sheetContainer}>
        <View style={styles.dragIndicator} />

        <View style={styles.headerRow}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {nombreUsuario.charAt(0).toUpperCase()}
            </Text>
          </View>

          <View style={styles.userInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.userName} numberOfLines={1}>
                {nombreUsuario}
              </Text>
            </View>
            <Text style={styles.userEmail} numberOfLines={1}>
              {correoUsuario}
            </Text>
          </View>

          <Pressable
            style={styles.closeBtn}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="close" size={18} color={colors.textSecondary} />
          </Pressable>
        </View>

        <View style={styles.optionsList}>
          <Pressable
            style={({ pressed }) => [
              styles.optionCard,
              pressed && styles.pressed,
            ]}
            onPress={() => navigateTo("Perfil")}
          >
            <View style={[styles.iconWrap, { backgroundColor: "#EEF2FF" }]}>
              <Ionicons
                name="person-outline"
                size={20}
                color={colors.primary}
              />
            </View>
            <View style={styles.optionTextGroup}>
              <Text style={styles.optionTitle}>Mi Perfil</Text>
              <Text style={styles.optionSub}>
                Cuenta académica, carrera y progreso
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={palette.neutral[400]}
            />
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.optionCard,
              pressed && styles.pressed,
            ]}
            onPress={() => navigateTo("Settings")}
          >
            <View style={[styles.iconWrap, { backgroundColor: "#EEF2FF" }]}>
              <Ionicons
                name="settings-outline"
                size={20}
                color={colors.primary}
              />
            </View>
            <View style={styles.optionTextGroup}>
              <Text style={styles.optionTitle}>Ajustes</Text>
              <Text style={styles.optionSub}>
                Notificaciones, tema visual y sistema
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={palette.neutral[400]}
            />
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.optionCard,
              pressed && styles.pressed,
            ]}
            onPress={() => navigateTo("ContactoFeedback")}
          >
            <View style={[styles.iconWrap, { backgroundColor: "#ECFDF5" }]}>
              <Ionicons
                name="chatbubble-ellipses-outline"
                size={20}
                color="#059669"
              />
            </View>
            <View style={styles.optionTextGroup}>
              <Text style={styles.optionTitle}>Enviar Feedback</Text>
              <Text style={styles.optionSub}>
                Sugerencias o reportar un error
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={palette.neutral[400]}
            />
          </Pressable>
        </View>

        <Pressable style={styles.logoutBtn} onPress={handleCerrarSesion}>
          <Ionicons name="log-out-outline" size={18} color={colors.danger} />
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(15, 23, 42, 0.4)",
  },
  backdrop: {
    flex: 1,
  },
  sheetContainer: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: spacing.md,
    paddingTop: 10,
    paddingBottom: 28,
  },
  dragIndicator: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: palette.neutral[300],
    alignSelf: "center",
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: palette.neutral[100],
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: fontSize.md,
  },
  userInfo: {
    flex: 1,
    marginLeft: 12,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  userName: {
    fontSize: fontSize.xs,
    fontWeight: "800",
    color: colors.text,
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "#FFFBEB",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  streakText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#B45309",
  },
  userEmail: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: palette.neutral[100],
    alignItems: "center",
    justifyContent: "center",
  },
  optionsList: {
    gap: 10,
    marginBottom: 20,
  },
  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.background,
    padding: 14,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.8,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  optionTextGroup: {
    flex: 1,
    marginLeft: 12,
  },
  optionTitle: {
    fontSize: fontSize.xs,
    fontWeight: "700",
    color: colors.text,
  },
  optionSub: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  logoutBtn: {
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#FEF2F2",
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: "#FCA5A5",
  },
  logoutText: {
    color: colors.danger,
    fontWeight: "700",
    fontSize: fontSize.xs,
  },
});
