import React from "react";
import { Modal, View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, palette, spacing, radius } from "../../theme";
import { Button } from "../atoms/Button.js";

// Colores por tipo de aviso, todos salen de la paleta del tema
const TONES = {
  info: {
    icon: "information-circle-outline",
    bg: palette.primary[50],
    fg: palette.primary[600],
  },
  success: {
    icon: "checkmark-circle-outline",
    bg: palette.secondary[50],
    fg: palette.secondary[700],
  },
  warning: {
    icon: "notifications-outline",
    bg: palette.tertiary[100],
    fg: palette.tertiary[700],
  },
  danger: {
    icon: "alert-circle-outline",
    bg: palette.danger + "1A", // el mismo rojo con 10 % de opacidad
    fg: palette.danger,
  },
};

/**
 * Modal de avisos del sistema, reutilizable en cualquier pantalla.
 * Uso: <AlertModal visible={v} onClose={...} tone="info" title="..." message="..." />
 * `children` permite agregar contenido extra entre el mensaje y los botones.
 */
export const AlertModal = ({
  visible,
  onClose,
  tone = "info",
  icon,
  title,
  message,
  primaryLabel = "Entendido",
  onPrimary,
  secondaryLabel,
  onSecondary,
  children,
}) => {
  const t = TONES[tone] ?? TONES.info;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      {/* Tocar el fondo oscuro cierra el modal */}
      <Pressable style={styles.backdrop} onPress={onClose}>
        {/* Este Pressable evita que tocar la tarjeta cierre el modal */}
        <Pressable style={styles.card} onPress={() => {}}>
          <View style={styles.topRow}>
            <View style={[styles.iconWrap, { backgroundColor: t.bg }]}>
              <Ionicons name={icon ?? t.icon} size={26} color={t.fg} />
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={12}
              accessibilityLabel="Cerrar aviso"
              style={styles.closeBtn}
            >
              <Ionicons name="close" size={18} color={colors.textSecondary} />
            </Pressable>
          </View>

          <Text style={styles.title}>{title}</Text>
          {!!message && <Text style={styles.message}>{message}</Text>}

          {children}

          <View style={styles.actions}>
            <Button
              title={primaryLabel}
              variant="primary"
              size="md"
              icon={
                <Ionicons name="arrow-forward" size={16} color={palette.white} />
              }
              iconPosition="right"
              onPress={() => {
                onPrimary?.();
                onClose?.();
              }}
            />
            {!!secondaryLabel && (
              <Button
                title={secondaryLabel}
                variant="secondary"
                size="md"
                onPress={() => {
                  onSecondary?.();
                  onClose?.();
                }}
              />
            )}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: palette.neutral[900] + "99", // 60 % de opacidad
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
  },
  card: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: colors.surface,
    borderRadius: radius.xl ?? 20,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.lg ?? 14,
    alignItems: "center",
    justifyContent: "center",
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: palette.neutral[100],
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
    marginTop: spacing.xs,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
});