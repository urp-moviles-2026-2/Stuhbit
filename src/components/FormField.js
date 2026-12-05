// src/components/FormField.js
// Único lugar donde se conecta un input a React Hook Form (LAB-05 req. 4).
import React, { forwardRef, useState } from "react";
import { Controller } from "react-hook-form";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, palette, spacing, typography, radius } from "../theme";

const FormField = forwardRef(function FormField(
  {
    control,
    name,
    label,
    labelRight, // nodo a la derecha de la etiqueta (ej. "¿Olvidaste tu clave?")
    icon, // nombre de Ionicons a la izquierda del input
    secureToggle = false, // contraseña con botón mostrar/ocultar
    style,
    multiline = false,
    numberOfLines = 1,
    ...inputProps
  },
  ref,
) {
  const [oculta, setOculta] = useState(true);
  const conContenedor = Boolean(icon) || secureToggle;

  return (
    <Controller
      control={control}
      name={name}
      render={({
        field: { value, onChange, onBlur },
        fieldState: { error },
      }) => {
        const input = (
          <TextInput
            ref={ref}
            value={value !== undefined && value !== null ? String(value) : ""}
            onChangeText={onChange}
            onBlur={onBlur}
            multiline={multiline}
            numberOfLines={numberOfLines}
            placeholderTextColor={colors.textPlaceholder}
            secureTextEntry={secureToggle ? oculta : inputProps.secureTextEntry}
            style={
              conContenedor
                ? [styles.inputInterno, style]
                : [
                    styles.input,
                    multiline && styles.inputMultiline,
                    Boolean(error) && styles.inputError,
                    style,
                  ]
            }
            accessibilityLabel={label || name}
            {...inputProps}
          />
        );

        return (
          <View style={styles.contenedor}>
            {label || labelRight ? (
              <View style={styles.labelRow}>
                {label ? <Text style={styles.label}>{label}</Text> : <View />}
                {labelRight}
              </View>
            ) : null}

            {conContenedor ? (
              <View style={[styles.caja, Boolean(error) && styles.inputError]}>
                {icon ? (
                  <Ionicons
                    name={icon}
                    size={18}
                    color={colors.textSecondary}
                  />
                ) : null}
                {input}
                {secureToggle ? (
                  <Pressable
                    onPress={() => setOculta((v) => !v)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={
                      oculta ? "Mostrar contraseña" : "Ocultar contraseña"
                    }
                  >
                    <Ionicons
                      name={oculta ? "eye-outline" : "eye-off-outline"}
                      size={18}
                      color={colors.textSecondary}
                    />
                  </Pressable>
                ) : null}
              </View>
            ) : (
              input
            )}

            {error?.message ? (
              <Text style={styles.mensajeError} accessibilityRole="alert">
                {error.message}
              </Text>
            ) : null}
          </View>
        );
      }}
    />
  );
});

const styles = StyleSheet.create({
  contenedor: {
    gap: spacing.xs || 4,
    marginBottom: spacing.xs || 4,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: {
    ...typography.caption,
    fontWeight: "600",
    color: colors.textSecondary,
    marginBottom: 2,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    color: colors.text,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    fontSize: 15,
  },
  inputMultiline: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  caja: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    height: 48,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: palette.neutral[50],
  },
  inputInterno: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    paddingVertical: 0,
  },
  inputError: {
    borderColor: colors.danger,
  },
  mensajeError: {
    ...typography.caption,
    color: colors.danger,
    marginTop: 2,
  },
});

export default FormField;
