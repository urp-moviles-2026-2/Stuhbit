// src/screens/NotesScreen.js
import React, { useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useFocusEffect } from "@react-navigation/native";

import { fetchMisApuntes, fetchCursosFiltro } from "../services/notesApi.js";
import { useSesion } from "../context/SesionContext.js";
import { colors, palette, spacing, fontSize, radius } from "../theme";
import { ScreenLayout } from "../components/templates/ScreenLayout.js";
import { AppHeader } from "../components/templates/AppHeader.js";

export default function NotesScreen() {
  const navigation = useNavigation();
  const { usuario } = useSesion();

  // Estados locales
  const [apuntes, setApuntes] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [cursoFiltro, setCursoFiltro] = useState("Todos");

  // 🔄 useFocusEffect asegura que los apuntes se recarguen al regresar de UploadNoteModal o NoteDetailScreen
  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      const cargarDatos = async () => {
        try {
          setCargando(true);
          const [apuntesData, cursosData] = await Promise.all([
            fetchMisApuntes(),
            fetchCursosFiltro(),
          ]);
          if (isMounted) {
            setApuntes(apuntesData);
            setCursos(cursosData);
          }
        } catch (err) {
          console.error("Error cargando pantalla de apuntes:", err);
        } finally {
          if (isMounted) setCargando(false);
        }
      };

      cargarDatos();

      return () => {
        isMounted = false;
      };
    }, []),
  );

  // Píldoras de cursos dinámicos traídos desde la tabla 'courses' + opción "Todos"
  const opcionesFiltro = useMemo(() => {
    return ["Todos", ...cursos.map((c) => c.name)];
  }, [cursos]);

  // Filtrado por búsqueda en texto y por curso seleccionado
  const apuntesFiltrados = useMemo(() => {
    return apuntes.filter((item) => {
      const nombreCurso = item.courses?.name || item.course || "";
      const coincideCurso =
        cursoFiltro === "Todos" || nombreCurso === cursoFiltro;

      const texto = busqueda.toLowerCase();
      const coincideTexto =
        !texto ||
        (item.title && item.title.toLowerCase().includes(texto)) ||
        nombreCurso.toLowerCase().includes(texto) ||
        (item.content && item.content.toLowerCase().includes(texto));

      return coincideCurso && coincideTexto;
    });
  }, [apuntes, cursoFiltro, busqueda]);

  // Apunte de Última Lectura (primer elemento)
  const ultimaLectura = useMemo(() => {
    return apuntes.length > 0 ? apuntes[0] : null;
  }, [apuntes]);

  return (
    <View style={styles.rootWrapper}>
      <ScreenLayout
        scrollable={true}
        header={
          <AppHeader
            appName="Stuhbit"
            currentScreenTitle="Apuntes Académicos"
            userName={usuario?.nombre || "Estudiante"}
            onChatPress={() => navigation.navigate("Chat")}
            onAvatarPress={() => navigation.navigate("ProfileMenu")}
          />
        }
      >
        {/* 1. Input de Búsqueda */}
        <View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={20}
            color={palette.neutral?.[400] || "#94A3B8"}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por tema, curso o palabras clave..."
            placeholderTextColor={palette.neutral?.[400] || "#94A3B8"}
            value={busqueda}
            onChangeText={setBusqueda}
          />
          {busqueda.length > 0 && (
            <Pressable onPress={() => setBusqueda("")}>
              <Ionicons
                name="close-circle"
                size={18}
                color={palette.neutral?.[400] || "#94A3B8"}
              />
            </Pressable>
          )}
        </View>

        {/* 2. Filtros Píldora de Cursos desde Supabase */}
        <View style={styles.filtersWrapper}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtersScroll}
          >
            {opcionesFiltro.map((nombreCurso) => {
              const isActive = cursoFiltro === nombreCurso;
              return (
                <Pressable
                  key={nombreCurso}
                  style={[
                    styles.filterPill,
                    isActive && styles.activeFilterPill,
                  ]}
                  onPress={() => setCursoFiltro(nombreCurso)}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      isActive && styles.activeFilterPillText,
                    ]}
                  >
                    {nombreCurso}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {cargando ? (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={{ marginVertical: 30 }}
          />
        ) : (
          <>
            {/* 3. Sección Última Lectura */}
            {ultimaLectura && cursoFiltro === "Todos" && !busqueda && (
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>Última Lectura</Text>
                <Pressable
                  style={styles.ultimaLecturaCard}
                  onPress={() =>
                    navigation.navigate("DetalleApunte", {
                      id: ultimaLectura.id,
                    })
                  }
                >
                  <View style={styles.lecturaThumbnailBox}>
                    <Ionicons
                      name="document-text-outline"
                      size={40}
                      color={palette.neutral?.[300] || "#CBD5E1"}
                    />
                    <View style={styles.pdfBadgeTop}>
                      <Ionicons
                        name="document-outline"
                        size={12}
                        color={colors.primary}
                      />
                      <Text style={styles.pdfBadgeText}>
                        {ultimaLectura.file_type || "NOTA"}
                      </Text>
                    </View>

                    <View style={styles.timeBadgeBottom}>
                      <Ionicons
                        name="time-outline"
                        size={12}
                        color={palette.white}
                      />
                      <Text style={styles.timeBadgeText}>
                        {ultimaLectura.read_time || "Reciente"}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.lecturaContent}>
                    <Text style={styles.lecturaCourseCode}>
                      {(
                        ultimaLectura.courses?.name ||
                        ultimaLectura.course ||
                        "ASIGNATURA"
                      ).toUpperCase()}
                    </Text>
                    <Text style={styles.lecturaTitle} numberOfLines={2}>
                      {ultimaLectura.title}
                    </Text>

                    <View style={styles.lecturaFooter}>
                      <Text style={styles.lecturaMetaText}>
                        {ultimaLectura.content
                          ? `${ultimaLectura.content.length} caracteres`
                          : "Sin contenido"}
                      </Text>
                      <Ionicons
                        name="bookmark-outline"
                        size={18}
                        color={palette.neutral?.[600] || "#475569"}
                      />
                    </View>
                  </View>
                </Pressable>
              </View>
            )}

            {/* 4. Lista de Todos los Apuntes */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>Todos los Apuntes</Text>

              {apuntesFiltrados.length === 0 ? (
                <View style={styles.emptyCard}>
                  <Ionicons
                    name="folder-open-outline"
                    size={36}
                    color={palette.neutral?.[400] || "#94A3B8"}
                  />
                  <Text style={styles.emptyText}>
                    No se encontraron apuntes registrados.
                  </Text>
                </View>
              ) : (
                <View style={styles.notesList}>
                  {apuntesFiltrados.map((item) => {
                    const cursoNombre =
                      item.courses?.name || item.course || "General";
                    const formato = item.file_type || "NOTA";

                    return (
                      <View key={item.id} style={styles.apunteCard}>
                        {/* Borde lateral violeta */}
                        <View style={styles.leftAccentBorder} />

                        <Pressable
                          style={styles.cardInnerContent}
                          onPress={() =>
                            navigation.navigate("DetalleApunte", {
                              id: item.id,
                            })
                          }
                        >
                          {/* Top Badges & Menú */}
                          <View style={styles.cardHeaderRow}>
                            <View style={styles.badgesGroup}>
                              <View style={styles.coursePillBadge}>
                                <Text style={styles.coursePillBadgeText}>
                                  {cursoNombre}
                                </Text>
                              </View>
                              <View style={styles.filePillBadge}>
                                <Ionicons
                                  name="document-outline"
                                  size={12}
                                  color={palette.neutral?.[600] || "#475569"}
                                />
                                <Text style={styles.filePillBadgeText}>
                                  {formato}
                                </Text>
                              </View>
                            </View>

                            <Ionicons
                              name="ellipsis-vertical"
                              size={18}
                              color={palette.neutral?.[600] || "#475569"}
                            />
                          </View>

                          {/* Título de la Nota */}
                          <Text style={styles.apunteTitle}>{item.title}</Text>

                          {/* Caja de Contenido / Resumen */}
                          <View style={styles.aiResumenBox}>
                            <View style={styles.aiHeaderRow}>
                              <Ionicons
                                name="checkmark-circle-outline"
                                size={16}
                                color="#10B981"
                              />
                              <Text style={styles.aiHeaderTitle}>
                                Contenido Guardado
                              </Text>
                            </View>
                            <Text style={styles.aiSubtitle} numberOfLines={2}>
                              {item.content || "Sin contenido adicional."}
                            </Text>
                          </View>

                          {/* Botones de Acción */}
                          <View style={styles.actionsRow}>
                            <Pressable
                              style={({ pressed }) => [
                                styles.btnEstudiar,
                                pressed && styles.btnPressed,
                              ]}
                              onPress={() =>
                                navigation.navigate("DetalleApunte", {
                                  id: item.id,
                                })
                              }
                            >
                              <Ionicons
                                name="play-circle-outline"
                                size={18}
                                color={palette.white}
                              />
                              <Text style={styles.btnEstudiarText}>
                                Estudiar con este apunte
                              </Text>
                            </Pressable>

                            <Pressable style={styles.circleActionBtn}>
                              <Ionicons
                                name="share-social-outline"
                                size={18}
                                color={colors.primary}
                              />
                            </Pressable>
                          </View>
                        </Pressable>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          </>
        )}
      </ScreenLayout>

      {/* Botón Flotante (FAB) de Nuevo Apunte */}
      <Pressable
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
        onPress={() => navigation.navigate("SubirApunte")}
      >
        <Ionicons name="add" size={22} color={palette.white} />
        <Text style={styles.fabText}>Nuevo Apunte</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  rootWrapper: {
    flex: 1,
    position: "relative",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface || palette.white,
    borderWidth: 1,
    borderColor: colors.border || "#E2E8F0",
    borderRadius: radius.lg ?? 16,
    paddingHorizontal: 14,
    height: 48,
    marginTop: spacing.xs ?? 6,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: fontSize.xs ?? 13,
    color: colors.text || "#0F172A",
    marginLeft: 8,
  },
  filtersWrapper: {
    height: 38,
    marginBottom: spacing.md ?? 16,
  },
  filtersScroll: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.full ?? 20,
    borderWidth: 1,
    borderColor: colors.border || "#E2E8F0",
    backgroundColor: colors.surface || palette.white,
  },
  activeFilterPill: {
    backgroundColor: colors.primary || "#4F46E5",
    borderColor: colors.primary || "#4F46E5",
  },
  filterPillText: {
    fontSize: fontSize.xs ?? 12,
    fontWeight: "700",
    color: palette.neutral?.[700] || "#334155",
  },
  activeFilterPillText: {
    color: palette.white,
  },
  sectionContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: fontSize.md ?? 16,
    fontWeight: "800",
    color: colors.text || "#0F172A",
    marginBottom: 12,
  },
  ultimaLecturaCard: {
    backgroundColor: colors.surface || palette.white,
    borderRadius: radius.xl ?? 20,
    borderWidth: 1,
    borderColor: colors.border || "#E2E8F0",
    padding: 12,
    flexDirection: "row",
    gap: 12,
    maxWidth: 320,
  },
  lecturaThumbnailBox: {
    width: 130,
    height: 120,
    backgroundColor: "#F8FAFC",
    borderRadius: radius.md ?? 12,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  pdfBadgeTop: {
    position: "absolute",
    top: 8,
    left: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: palette.white,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  pdfBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: colors.primary,
  },
  timeBadgeBottom: {
    position: "absolute",
    bottom: 8,
    right: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(15, 23, 42, 0.75)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  timeBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: palette.white,
  },
  lecturaContent: {
    flex: 1,
    justifyContent: "space-between",
  },
  lecturaCourseCode: {
    fontSize: 10,
    fontWeight: "800",
    color: colors.primary,
  },
  lecturaTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.text || "#0F172A",
  },
  lecturaFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  lecturaMetaText: {
    fontSize: 11,
    color: colors.textSecondary || "#64748B",
  },
  notesList: {
    gap: 16,
    paddingBottom: 90,
  },
  apunteCard: {
    backgroundColor: colors.surface || palette.white,
    borderRadius: radius.xl ?? 20,
    borderWidth: 1,
    borderColor: colors.border || "#E2E8F0",
    position: "relative",
    overflow: "hidden",
  },
  leftAccentBorder: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
    backgroundColor: colors.primary || "#4F46E5",
  },
  cardInnerContent: {
    padding: 16,
    paddingLeft: 20,
    gap: 10,
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  badgesGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  coursePillBadge: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 14,
  },
  coursePillBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.primary || "#4F46E5",
  },
  filePillBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    gap: 4,
  },
  filePillBadgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: palette.neutral?.[600] || "#475569",
  },
  apunteTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text || "#0F172A",
  },
  aiResumenBox: {
    backgroundColor: "#F8FAFC",
    borderRadius: radius.md ?? 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    gap: 4,
  },
  aiHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  aiHeaderTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: "#059669",
  },
  aiSubtitle: {
    fontSize: 11,
    color: colors.textSecondary || "#64748B",
    marginBottom: 4,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 4,
  },
  btnEstudiar: {
    flex: 1,
    backgroundColor: colors.primary || "#4F46E5",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: radius.lg ?? 16,
    gap: 8,
  },
  btnPressed: {
    opacity: 0.85,
  },
  btnEstudiarText: {
    color: palette.white,
    fontSize: 13,
    fontWeight: "700",
  },
  circleActionBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyCard: {
    backgroundColor: colors.surface || palette.white,
    borderRadius: radius.md ?? 12,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border || "#E2E8F0",
    gap: 8,
  },
  emptyText: {
    fontSize: fontSize.xs ?? 12,
    color: colors.textSecondary || "#64748B",
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 16,
    backgroundColor: colors.primary || "#4F46E5",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: radius.full || 9999,
    gap: 6,
    elevation: 4,
    zIndex: 99,
  },
  fabPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  fabText: {
    color: palette.white,
    fontWeight: "700",
    fontSize: fontSize.sm ?? 14,
  },
});
