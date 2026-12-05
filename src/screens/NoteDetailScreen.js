// src/screens/NoteDetailScreen.js
import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
  ActivityIndicator,
  Alert,
  Platform,
  Modal,
  TextInput,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";

import {
  fetchApuntePorId,
  deleteApunteRemoto,
  updateApunteRemoto,
} from "../services/notesApi.js";
import { colors, palette, fontSize, radius } from "../theme";
import KeyboardAvoid from "../components/KeyboardAvoid";

export default function NoteDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();

  const noteId = route.params?.id;

  const [apunte, setApunte] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [eliminando, setEliminando] = useState(false);

  // Estados para Modal de Edición rápida
  const [modalEditVisible, setModalEditVisible] = useState(false);
  const [editTitulo, setEditTitulo] = useState("");
  const [editContenido, setEditContenido] = useState("");
  const [guardandoEdit, setGuardandoEdit] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      const cargarDetalle = async () => {
        if (!noteId) return;
        try {
          setCargando(true);
          const data = await fetchApuntePorId(noteId);
          if (isMounted) {
            setApunte(data);
            setEditTitulo(data.title || "");
            setEditContenido(data.content || "");
          }
        } catch (err) {
          console.error("Error al obtener detalle del apunte:", err);
          const msg = "No se pudo cargar la información del apunte.";
          Platform.OS === "web" ? window.alert(msg) : Alert.alert("Error", msg);
        } finally {
          if (isMounted) setCargando(false);
        }
      };

      cargarDetalle();

      return () => {
        isMounted = false;
      };
    }, [noteId]),
  );

  const handleConfirmarEliminar = () => {
    const ejecutarEliminacion = async () => {
      try {
        setEliminando(true);
        await deleteApunteRemoto(noteId);
        navigation.goBack();
      } catch (err) {
        const msg = err.message || "No se pudo eliminar el apunte.";
        Platform.OS === "web" ? window.alert(msg) : Alert.alert("Error", msg);
      } finally {
        setEliminando(false);
      }
    };

    if (Platform.OS === "web") {
      if (window.confirm("¿Estás seguro de que deseas eliminar este apunte?")) {
        ejecutarEliminacion();
      }
    } else {
      Alert.alert(
        "Eliminar Apunte",
        "¿Estás seguro de que deseas eliminar este apunte de forma permanente?",
        [
          { text: "Cancelar", style: "cancel" },
          {
            text: "Eliminar",
            style: "destructive",
            onPress: ejecutarEliminacion,
          },
        ],
      );
    }
  };

  const handleGuardarEdicion = async () => {
    if (!editTitulo.trim()) {
      const msg = "El título no puede estar vacío.";
      Platform.OS === "web" ? window.alert(msg) : Alert.alert("Error", msg);
      return;
    }

    try {
      setGuardandoEdit(true);
      const apunteActualizado = await updateApunteRemoto(noteId, {
        title: editTitulo.trim(),
        content: editContenido.trim(),
      });
      setApunte(apunteActualizado);
      setModalEditVisible(false);
    } catch (err) {
      console.error("Error al actualizar apunte:", err);
      const msg = err.message || "No se pudo actualizar el apunte.";
      Platform.OS === "web" ? window.alert(msg) : Alert.alert("Error", msg);
    } finally {
      setGuardandoEdit(false);
    }
  };

  const nombreCurso = apunte?.courses?.name || apunte?.course || "ASIGNATURA";
  const fechaFormateada = apunte?.created_at
    ? new Date(apunte.created_at).toLocaleDateString("es-PE", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Reciente";

  // Solo cargamos como imagen remota si es una URL http/https válida
  const tieneImagenRemota =
    typeof apunte?.file_url === "string" && apunte.file_url.startsWith("http");

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.rootWrapper}>
        {/* Top Bar limpia estilo Perfil / Detalle */}
        <View style={styles.topBar}>
          <Pressable
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            hitSlop={10}
          >
            <Ionicons
              name="chevron-back"
              size={22}
              color={colors.text || "#0F172A"}
            />
          </Pressable>
          <Text style={styles.topBarTitle}>Detalle de Apunte</Text>
          <View style={styles.topBarSpacer} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {cargando ? (
            <ActivityIndicator
              size="large"
              color={colors.primary}
              style={{ marginVertical: 40 }}
            />
          ) : !apunte ? (
            <View style={styles.emptyCard}>
              <Ionicons name="alert-circle-outline" size={40} color="#EF4444" />
              <Text style={styles.emptyText}>
                El apunte no está disponible.
              </Text>
            </View>
          ) : (
            <View style={styles.contentContainer}>
              {/* 1. Tarjeta Encabezado del Apunte */}
              <View style={styles.cardHeader}>
                <View style={styles.tagsRow}>
                  <View style={styles.badgesGroup}>
                    <View style={styles.fileTypeBadge}>
                      <Ionicons
                        name="camera-outline"
                        size={14}
                        color="#059669"
                      />
                      <Text style={styles.fileTypeBadgeText}>
                        {apunte.file_type || "FOTO"}
                      </Text>
                    </View>

                    <View style={styles.courseBadge}>
                      <Text style={styles.courseBadgeText}>{nombreCurso}</Text>
                    </View>
                  </View>

                  <Text style={styles.dateText}>{fechaFormateada}</Text>
                </View>

                <Text style={styles.noteTitle}>{apunte.title}</Text>
              </View>

              {/* 2. Tarjeta de Imagen remota (Supabase Storage) */}
              {tieneImagenRemota && (
                <View style={styles.cardMedia}>
                  <Image
                    source={{ uri: apunte.file_url }}
                    style={styles.mediaImage}
                    resizeMode="cover"
                  />
                  <View style={styles.mediaFooterRow}>
                    <View style={styles.mediaFilenameBox}>
                      <Ionicons
                        name="image-outline"
                        size={16}
                        color={palette.neutral?.[600] || "#475569"}
                      />
                      <Text style={styles.mediaFilenameText} numberOfLines={1}>
                        {apunte.file_url.split("/").pop()?.split("?")[0] ||
                          "apunte_imagen.jpg"}
                      </Text>
                    </View>
                    <Text style={styles.mediaSizeText}>Imagen HD</Text>
                  </View>
                </View>
              )}

              {/* Aviso si el apunte tenía una ruta local antigua no persistente */}
              {apunte.file_url && !tieneImagenRemota && (
                <View style={styles.cardMedia}>
                  <View style={styles.localWarningBox}>
                    <Ionicons
                      name="cloud-offline-outline"
                      size={22}
                      color="#64748B"
                    />
                    <Text style={styles.localWarningText}>
                      Esta nota guardó una ruta local antigua y no fue subida a
                      Supabase Storage. Crea una nueva nota con foto para verla
                      desde cualquier dispositivo.
                    </Text>
                  </View>
                </View>
              )}

              {/* 3. Tarjeta de Contenido / Texto */}
              <View style={styles.cardContent}>
                <View style={styles.contentHeaderRow}>
                  <Ionicons
                    name="menu-outline"
                    size={18}
                    color={colors.primary || "#4F46E5"}
                  />
                  <Text style={styles.contentSectionTitle}>Contenido</Text>
                </View>

                <Text style={styles.bodyText}>
                  {apunte.content || "Sin contenido de texto registrado."}
                </Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* 4. Barra Inferior de Acciones (Eliminar / Editar) */}
        {apunte && (
          <View style={styles.bottomActionBar}>
            <Pressable
              style={({ pressed }) => [
                styles.btnEliminar,
                pressed && styles.btnPressed,
                eliminando && styles.btnDisabled,
              ]}
              onPress={handleConfirmarEliminar}
              disabled={eliminando}
            >
              {eliminando ? (
                <ActivityIndicator color="#EF4444" size="small" />
              ) : (
                <>
                  <Ionicons name="trash-outline" size={18} color="#EF4444" />
                  <Text style={styles.btnEliminarText}>Eliminar</Text>
                </>
              )}
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.btnEditar,
                pressed && styles.btnPressed,
              ]}
              onPress={() => setModalEditVisible(true)}
            >
              <Ionicons name="create-outline" size={18} color={palette.white} />
              <Text style={styles.btnEditarText}>Editar Apunte</Text>
            </Pressable>
          </View>
        )}

        {/* Modal para Editar Título y Contenido */}
        <Modal
          visible={modalEditVisible}
          transparent
          animationType="slide"
          statusBarTranslucent
          onRequestClose={() => setModalEditVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <KeyboardAvoid style={styles.modalAvoid}>
              <View style={styles.modalCard}>
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                >
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Editar Apunte</Text>
                    <Pressable onPress={() => setModalEditVisible(false)}>
                      <Ionicons
                        name="close-outline"
                        size={22}
                        color="#475569"
                      />
                    </Pressable>
                  </View>

                  <Text style={styles.fieldLabel}>Título del apunte</Text>
                  <View style={styles.inputWrapper}>
                    <TextInput
                      style={styles.textInput}
                      value={editTitulo}
                      onChangeText={setEditTitulo}
                    />
                  </View>

                  <Text style={styles.fieldLabel}>Contenido</Text>
                  <View style={styles.textAreaWrapper}>
                    <TextInput
                      style={styles.textAreaInput}
                      value={editContenido}
                      onChangeText={setEditContenido}
                      multiline
                      numberOfLines={6}
                    />
                  </View>

                  <Pressable
                    style={({ pressed }) => [
                      styles.btnGuardarModal,
                      pressed && styles.btnPressed,
                      guardandoEdit && styles.btnDisabled,
                    ]}
                    onPress={handleGuardarEdicion}
                    disabled={guardandoEdit}
                  >
                    {guardandoEdit ? (
                      <ActivityIndicator color={palette.white} />
                    ) : (
                      <Text style={styles.btnGuardarModalText}>
                        Guardar Cambios
                      </Text>
                    )}
                  </Pressable>
                </ScrollView>
              </View>
            </KeyboardAvoid>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background || "#F8FAFC",
  },
  rootWrapper: {
    flex: 1,
    position: "relative",
  },
  topBar: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    backgroundColor: colors.surface || palette.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border || "#E2E8F0",
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  topBarTitle: {
    fontSize: fontSize.md ?? 16,
    fontWeight: "800",
    color: colors.text || "#0F172A",
  },
  topBarSpacer: {
    width: 36,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  contentContainer: {
    gap: 16,
  },
  emptyCard: {
    backgroundColor: colors.surface || palette.white,
    borderRadius: radius.lg ?? 16,
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 20,
  },
  emptyText: {
    fontSize: fontSize.sm ?? 14,
    color: colors.textSecondary || "#64748B",
  },
  cardHeader: {
    backgroundColor: colors.surface || palette.white,
    borderRadius: radius.xl ?? 20,
    borderWidth: 1,
    borderColor: colors.border || "#E2E8F0",
    padding: 16,
    gap: 12,
  },
  tagsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  badgesGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  fileTypeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.md ?? 12,
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  fileTypeBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#059669",
  },
  courseBadge: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.md ?? 12,
  },
  courseBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.primary || "#4F46E5",
  },
  dateText: {
    fontSize: 12,
    color: colors.textSecondary || "#64748B",
    fontWeight: "600",
  },
  noteTitle: {
    fontSize: fontSize.lg ?? 20,
    fontWeight: "800",
    color: colors.text || "#0F172A",
    lineHeight: 26,
  },
  cardMedia: {
    backgroundColor: colors.surface || palette.white,
    borderRadius: radius.xl ?? 20,
    borderWidth: 1,
    borderColor: colors.border || "#E2E8F0",
    padding: 12,
    gap: 10,
  },
  mediaImage: {
    width: "100%",
    height: 220,
    borderRadius: radius.lg ?? 16,
  },
  mediaFooterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  mediaFilenameBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  mediaFilenameText: {
    fontSize: 12,
    fontWeight: "600",
    color: palette.neutral?.[700] || "#334155",
  },
  mediaSizeText: {
    fontSize: 12,
    color: colors.textSecondary || "#64748B",
    fontWeight: "600",
  },
  localWarningBox: {
    padding: 16,
    alignItems: "center",
    gap: 8,
  },
  localWarningText: {
    fontSize: 12,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 18,
  },
  cardContent: {
    backgroundColor: colors.surface || palette.white,
    borderRadius: radius.xl ?? 20,
    borderWidth: 1,
    borderColor: colors.border || "#E2E8F0",
    padding: 16,
    gap: 12,
  },
  contentHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  contentSectionTitle: {
    fontSize: fontSize.md ?? 16,
    fontWeight: "800",
    color: colors.text || "#0F172A",
  },
  bodyText: {
    fontSize: fontSize.sm ?? 14,
    color: colors.text || "#334155",
    lineHeight: 22,
  },
  bottomActionBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface || palette.white,
    borderTopWidth: 1,
    borderColor: colors.border || "#E2E8F0",
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    elevation: 8,
    zIndex: 90,
  },
  btnEliminar: {
    flex: 0.38,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: radius.full ?? 20,
    gap: 6,
  },
  btnEliminarText: {
    color: "#EF4444",
    fontSize: 14,
    fontWeight: "700",
  },
  btnEditar: {
    flex: 0.62,
    backgroundColor: colors.primary || "#4F46E5",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: radius.full ?? 20,
    gap: 8,
  },
  btnEditarText: {
    color: palette.white,
    fontSize: 14,
    fontWeight: "800",
  },
  btnPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  btnDisabled: {
    backgroundColor: palette.neutral?.[200] || "#E2E8F0",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.5)",
    justifyContent: "flex-end",
  },
  modalAvoid: {
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: colors.surface || palette.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text || "#0F172A",
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text || "#0F172A",
    marginTop: 8,
    marginBottom: 4,
  },
  inputWrapper: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 46,
    justifyContent: "center",
  },
  textInput: {
    fontSize: 14,
    color: "#0F172A",
  },
  textAreaWrapper: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    height: 120,
  },
  textAreaInput: {
    fontSize: 14,
    color: "#0F172A",
    textAlignVertical: "top",
    flex: 1,
  },
  btnGuardarModal: {
    backgroundColor: colors.primary || "#4F46E5",
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: "center",
    marginTop: 16,
  },
  btnGuardarModalText: {
    color: palette.white,
    fontWeight: "800",
    fontSize: 14,
  },
});
