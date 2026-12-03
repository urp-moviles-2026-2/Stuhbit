import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { colors, palette, fontSize, spacing } from "../../theme";
import { useSesion } from "../../context/SesionContext";

export function GlobalHeader() {
  const navigation = useNavigation();
  const { usuario } = useSesion();

  const inicial = (usuario?.nombre || "F").charAt(0).toUpperCase();

  return (
    <View style={styles.container}>
      {/* Isotipo + Nombre Stuhbit */}
      <View style={styles.brandGroup}>
        <View style={styles.logoBadge}>
          <Ionicons name="school" size={18} color="#FFFFFF" />
        </View>
        <Text style={styles.brandTitle}>Stuhbit</Text>
      </View>

      {/* Notificaciones + Perfil */}
      <View style={styles.actionsGroup}>
        <Pressable style={styles.iconBtn} onPress={() => {}}>
          <Ionicons
            name="notifications-outline"
            size={20}
            color={colors.text}
          />
          <View style={styles.dotBadge} />
        </Pressable>

        <Pressable
          style={styles.avatarBtn}
          onPress={() => navigation.navigate("ProfileMenu")}
        >
          <Text style={styles.avatarText}>{inicial}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  brandGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logoBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  brandTitle: {
    fontSize: fontSize.md,
    fontWeight: "800",
    color: colors.text,
  },
  actionsGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: palette.neutral[100],
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  dotBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.danger,
    borderWidth: 1,
    borderColor: colors.surface,
  },
  avatarBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: fontSize.xs,
  },
});
