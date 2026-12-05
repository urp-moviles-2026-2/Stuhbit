// src/screens/UploadNoteModal.js
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Platform,
  Alert,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useHeaderHeight } from "@react-navigation/elements";
import KeyboardAvoid from "../components/KeyboardAvoid.js";
import * as ImagePicker from "expo-image-picker";

import {
  fetchCursosFiltro,
  insertApunteRemoto,
  subirImagenApunte,
} from "../services/notesApi.js";
import { colors, palette, spacing, fontSize, radius } from "../theme";
import { supabase } from "../lib/supabase.js";

const COLOR_DOTS = [
  colors.primary || "#4F46E5",
  palette.indigo?.[500] || "#6366F1",
  palette.amber?.[600] || "#D97706",
  palette.emerald?.[500] || "#10B981",
  palette.pink?.[500] || "#EC4899",
];

export default function UploadNoteModal() {
  const navigation = useNavigation();
  const headerHeight = useHeaderHeight();

  const [titulo, setTitulo] = useState("");
  const [contenido, setContenido] = useState("");
  const [fotoUri, setFotoUri] = useState(null);
  const [cursoSeleccionado, setCursoSeleccionado] = useState(null);

  const [cursos, setCursos] = useState([]);
  const [cargandoCursos, setCargandoCursos] = useState(true);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    cargarCursos();
  }, []);

  const cargarCursos = async () => {
    try {
      setCargandoCursos(true);
      const data = await fetchCursosFiltro();
      setCursos(data);
      if (data.length > 0) {
        setCursoSeleccionado(data[0]);
      }
    } catch (err) {
      console.error("Error al cargar asignaturas:", err);
    } finally {
      setCargandoCursos(false);
    }
  };

  const handleCrearApunte = async () => {
    if (!titulo.trim()) {
      const msg = "Por favor ingresa un título para el apunte.";
      Platform.OS === "web"
        ? window.alert(msg)
        : Alert.alert("Campo requerido", msg);
      return;
    }

    if (!cursoSeleccionado) {
      const msg = "Debes seleccionar una asignatura obligatoria.";
      Platform.OS === "web"
        ? window.alert(msg)
        : Alert.alert("Asignatura requerida", msg);
      return;
    }

    try {
      setGuardando(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      let fotoUrlPublico = null;
      if (fotoUri) {
        fotoUrlPublico = await subirImagenApunte(fotoUri, user.id);
      }

      const payload = {
        title: titulo.trim(),
        content: contenido.trim(),
        course_id: cursoSeleccionado.id,
        file_type: fotoUri ? "FOTO" : "NOTA",
        file_url: fotoUrlPublico || null,
      };

      await insertApunteRemoto(payload);
      navigation.goBack();
    } catch (err) {
      console.error("Error al guardar apunte:", err);
      const msg = err.message || "No se pudo crear el apunte.";
      Platform.OS === "web" ? window.alert(msg) : Alert.alert("Error", msg);
    } finally {
      setGuardando(false);
    }
  };

  // Función exclusiva para tomar foto con la cámara y adjuntarla
  const handleTomarFoto = async () => {
    try {
      const permissionResult =
        await ImagePicker.requestCameraPermissionsAsync();

      if (!permissionResult.granted) {
        const msg =
          "Se requiere permiso para acceder a la cámara del dispositivo.";
        Platform.OS === "web"
          ? window.alert(msg)
          : Alert.alert("Permiso Denegado", msg);
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setFotoUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Error al tomar la foto:", error);
      Alert.alert("Error", "No se pudo acceder a la cámara.");
    }
  };

  return (
    <View style={styles.backdrop}>
      <KeyboardAvoid offset={headerHeight} style={styles.avoid}>
        <View style={styles.modalCard}>
          {/* Handle Bar Superior */}
          <View style={styles.handleBar} />

          {/* Encabezado */}
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.modalTitle}>Nuevo Apunte</Text>
              <Text style={styles.modalSubtitle}>
                Escribe tus notas o toma una foto de la clase.
              </Text>
            </View>
            <Pressable
              style={styles.closeBtn}
              onPress={() => navigation.goBack()}
            >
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
            {/* Título del Apunte */}
            <Text style={styles.fieldLabel}>Título del apunte</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.textInput}
                placeholder="Ej. Patrones de Diseño y State"
                placeholderTextColor={palette.neutral?.[400] || "#94A3B8"}
                value={titulo}
                onChangeText={setTitulo}
              />
            </View>

            {/* Materia / Asignatura */}
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.fieldLabel}>Materia / Asignatura</Text>
              <View style={styles.requiredBadge}>
                <Text style={styles.requiredBadgeText}>Obligatorio</Text>
              </View>
            </View>

            {cargandoCursos ? (
              <ActivityIndicator
                size="small"
                color={colors.primary}
                style={{ marginVertical: 8 }}
              />
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.pillsScroll}
              >
                {cursos.map((curso, index) => {
                  const isSelected = cursoSeleccionado?.id === curso.id;
                  const dotColor = COLOR_DOTS[index % COLOR_DOTS.length];
                  return (
                    <Pressable
                      key={curso.id}
                      style={[
                        styles.materiaPill,
                        isSelected && styles.activeMateriaPill,
                      ]}
                      onPress={() => setCursoSeleccionado(curso)}
                    >
                      {isSelected ? (
                        <Ionicons
                          name="checkmark"
                          size={14}
                          color={palette.white}
                        />
                      ) : (
                        <View
                          style={[
                            styles.colorDot,
                            { backgroundColor: dotColor },
                          ]}
                        />
                      )}
                      <Text
                        style={[
                          styles.materiaPillText,
                          isSelected && styles.activeMateriaPillText,
                        ]}
                      >
                        #{curso.name.replace(/\s+/g, "")}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}

            {/* Área de Contenido */}
            <Text style={styles.fieldLabel}>Contenido</Text>
            <View style={styles.textAreaWrapper}>
              <TextInput
                style={styles.textAreaInput}
                placeholder="Escribe las ideas principales, fórmulas o recordatorios..."
                placeholderTextColor={palette.neutral?.[400] || "#94A3B8"}
                value={contenido}
                onChangeText={setContenido}
                multiline
                numberOfLines={4}
              />
            </View>

            {/* Vista previa si se tomó una foto */}
            {fotoUri && (
              <View style={styles.previewBox}>
                <Image source={{ uri: fotoUri }} style={styles.previewImage} />
                <Pressable
                  style={styles.removePhotoBtn}
                  onPress={() => setFotoUri(null)}
                >
                  <Ionicons name="trash-outline" size={16} color="#EF4444" />
                  <Text style={styles.removePhotoText}>Quitar Foto</Text>
                </Pressable>
              </View>
            )}
          </ScrollView>

          {/* Botones de Acción */}
          <View style={styles.footerContainer}>
            <Pressable
              style={({ pressed }) => [
                styles.btnCrear,
                pressed && styles.btnPressed,
                guardando && styles.btnDisabled,
              ]}
              onPress={handleCrearApunte}
              disabled={guardando}
            >
              {guardando ? (
                <ActivityIndicator color={palette.white} />
              ) : (
                <>
                  <Ionicons
                    name="add-circle-outline"
                    size={22}
                    color={palette.white}
                  />
                  <Text style={styles.btnCrearText}>Crear Apunte</Text>
                </>
              )}
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.btnEscanear,
                pressed && styles.btnPressed,
              ]}
              onPress={handleTomarFoto}
            >
              <Ionicons
                name="camera-outline"
                size={20}
                color={colors.primary || "#4F46E5"}
              />
              <Text style={styles.btnEscanearText}>
                {fotoUri ? "Cambiar Foto" : "Tomar Foto"}
              </Text>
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
    marginBottom: 14,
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
    gap: 10,
    paddingBottom: 10,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  fieldLabel: {
    fontSize: fontSize.xs ?? 13,
    fontWeight: "700",
    color: colors.text || "#0F172A",
    marginTop: 2,
  },
  requiredBadge: {
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  requiredBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#EF4444",
  },
  inputWrapper: {
    backgroundColor: colors.background || "#F8FAFC",
    borderWidth: 1,
    borderColor: colors.border || "#E2E8F0",
    borderRadius: radius.lg ?? 16,
    paddingHorizontal: 14,
    height: 48,
    justifyContent: "center",
  },
  textInput: {
    fontSize: fontSize.sm ?? 14,
    color: colors.text || "#0F172A",
    fontWeight: "500",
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
    gap: 6,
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
  textAreaWrapper: {
    backgroundColor: colors.background || "#F8FAFC",
    borderWidth: 1,
    borderColor: colors.border || "#E2E8F0",
    borderRadius: radius.lg ?? 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    height: 90,
  },
  textAreaInput: {
    fontSize: fontSize.sm ?? 14,
    color: colors.text || "#0F172A",
    textAlignVertical: "top",
    flex: 1,
  },
  previewBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F1F5F9",
    padding: 8,
    borderRadius: 12,
    marginTop: 4,
  },
  previewImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
  },
  removePhotoBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
  },
  removePhotoText: {
    fontSize: 12,
    color: "#EF4444",
    fontWeight: "600",
  },
  footerContainer: {
    marginTop: 12,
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
  },
  btnEscanear: {
    backgroundColor: palette.primary?.[50] || "#EEF2FF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: radius.full ?? 20,
    gap: 8,
  },
  btnPressed: {
    opacity: 0.85,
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
  btnEscanearText: {
    color: colors.primary || "#4F46E5",
    fontSize: fontSize.sm ?? 14,
    fontWeight: "700",
  },
});
