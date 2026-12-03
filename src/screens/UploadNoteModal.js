// src/screens/UploadNoteModal.js
import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { colors, palette, radius, spacing, fontSize } from "../theme";

export default function UploadNoteModal() {
  const navigation = useNavigation();
  const [selectedType, setSelectedType] = useState(null);

  const methods = [
    {
      id: "pdf",
      icon: "document-text-outline",
      title: "Documento o PDF",
      subtitle: "Importa lecturas, diapositivas o guías",
      color: "#2563EB",
      bg: "#EFF6FF",
    },
    {
      id: "ocr",
      icon: "camera-outline",
      title: "Escanear Pizarra / Cuaderno",
      subtitle: "Toma una foto y extrae texto mediante OCR",
      color: "#059669",
      bg: "#ECFDF5",
    },
    {
      id: "audio",
      icon: "mic-outline",
      title: "Nota de Voz / Clase",
      subtitle: "Graba la explicación y genera resúmenes",
      color: "#D97706",
      bg: "#FFFBEB",
    },
  ];

  const handleSelect = (id) => {
    setSelectedType(id);
    Alert.alert(
      "Procesando Apunte",
      "El archivo se está procesando con el motor de IA de Stuhbit.",
      [
        {
          text: "Entendido",
          onPress: () => navigation.goBack(),
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Agregar Nuevo Apunte</Text>
        <Pressable onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={24} color={colors.textSecondary} />
        </Pressable>
      </View>

      <Text style={styles.subtitle}>
        Selecciona cómo deseas registrar tu material de estudio:
      </Text>

      <View style={styles.list}>
        {methods.map((item) => (
          <Pressable
            key={item.id}
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            onPress={() => handleSelect(item.id)}
          >
            <View style={[styles.iconBox, { backgroundColor: item.bg }]}>
              <Ionicons name={item.icon} size={24} color={item.color} />
            </View>
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={palette.neutral[400]}
            />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.md,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  title: { fontSize: fontSize.md, fontWeight: "700", color: colors.text },
  subtitle: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginBottom: 20,
  },
  list: { gap: 12 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: { opacity: 0.8 },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  cardContent: { flex: 1, marginLeft: 12 },
  cardTitle: { fontSize: fontSize.xs, fontWeight: "700", color: colors.text },
  cardSubtitle: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
});
