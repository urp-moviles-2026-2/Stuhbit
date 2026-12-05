// src/components/templates/AppHeader.js
import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, palette, radius, spacing, fontSize } from "../../theme";
import { Avatar } from "../atoms/Avatar.js";

export const AppHeader = ({
  appName = "Estudy",
  currentScreenTitle,
  avatarSource,
  userName = "Sofía Morales",
  onAvatarPress,
  onChatPress,
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      {/* Sección Izquierda: Logo e indicador de pantalla */}
      <View style={styles.leftSection}>
        <View style={styles.logoIcon}>
          <Ionicons name="book" size={18} color={palette.white} />
        </View>
        <View style={styles.titleWrapper}>
          <Text style={styles.appName}>{appName}</Text>
          {currentScreenTitle ? (
            <Text style={styles.currentScreen}>{currentScreenTitle}</Text>
          ) : null}
        </View>
      </View>

      {/* Sección Derecha: Botón de chat y Avatar */}
      <View style={styles.rightSection}>
        {onChatPress ? (
          <Pressable
            style={styles.chatBtn}
            onPress={onChatPress}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel="Abrir asistente de IA"
          >
            <Ionicons
              name="chatbubble-ellipses-outline"
              size={20}
              color={colors.primary}
            />
          </Pressable>
        ) : null}

        <Avatar
          source={avatarSource}
          name={userName}
          size={36}
          onPress={onAvatarPress}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md ?? 16,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  leftSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs ?? 10,
  },
  logoIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.md ?? 10,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  titleWrapper: {
    justifyContent: "center",
  },
  appName: {
    fontSize: fontSize.md ?? 16,
    fontWeight: "800",
    color: colors.primary,
    letterSpacing: -0.3,
  },
  currentScreen: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.textSecondary,
    marginTop: -2,
  },
  rightSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs ?? 10,
  },
  chatBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: palette.primary[50],
    alignItems: "center",
    justifyContent: "center",
  },
});
