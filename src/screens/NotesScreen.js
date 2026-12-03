// src/screens/NotesScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

import { colors, spacing, fontSize, radius } from "../theme";
import { GlobalHeader } from "../components/organisms/GlobalHeader";
import { StudyNoteCard } from "../components/organisms/StudyNoteCard";
import { RecentNoteCard } from "../components/molecules/RecentNoteCard";

const MOCK_NOTES = [
  {
    id: "n1",
    course: "Sistemas Distribuidos",
    title: "Consenso en Raft y Tolerancia a Fallos",
    summary:
      "Explicación del algoritmo Raft, roles de nodos (Leader, Follower, Candidate) y heartbeat.",
    date: "Hoy, 10:30 AM",
    formatBadge: "PDF",
    aiBadge: "Resumen IA",
  },
  {
    id: "n2",
    course: "Calidad de Software",
    title: "Métricas SQALE y Deuda Técnica",
    summary:
      "Análisis de mantenibilidad en SonarQube, reglas de evaluación e iteraciones V&V.",
    date: "Ayer",
    formatBadge: "Audio",
    aiBadge: "Transcripción",
  },
  {
    id: "n3",
    course: "Arquitectura Cloud",
    title: "Patrones de Microservicios con Dapr",
    summary:
      "Service invocation, pub/sub con RabbitMQ y gestión de estado con Redis en Kubernetes.",
    date: "28 Nov",
    formatBadge: "Pizarra",
    aiBadge: "OCR Flashcards",
  },
];

export default function NotesScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  const [query, setQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("Todos");

  const tags = [
    "Todos",
    "Sistemas Distribuidos",
    "Calidad de Software",
    "Arquitectura Cloud",
  ];

  const filteredNotes = MOCK_NOTES.filter((note) => {
    const matchesQuery =
      note.title.toLowerCase().includes(query.toLowerCase()) ||
      note.course.toLowerCase().includes(query.toLowerCase());
    const matchesTag = selectedTag === "Todos" || note.course === selectedTag;
    return matchesQuery && matchesTag;
  });

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="dark" translucent backgroundColor="transparent" />
      <GlobalHeader />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.headerTitle}>Apuntes de Estudio</Text>
        <Text style={styles.headerSub}>
          Organiza, resume y genera tarjetas de repaso automáticamente
        </Text>

        {/* Buscador de Apuntes */}
        <View style={styles.searchBar}>
          <Ionicons
            name="search-outline"
            size={18}
            color={colors.textSecondary}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por tema, curso o palabras clave..."
            value={query}
            onChangeText={setQuery}
            placeholderTextColor={colors.textSecondary}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery("")}>
              <Ionicons
                name="close-circle"
                size={18}
                color={colors.textSecondary}
              />
            </Pressable>
          )}
        </View>

        {/* Chips de Categorías totalmente redondeados (Pill Style) */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.tagsRow}
        >
          {tags.map((tag) => {
            const isSelected = selectedTag === tag;
            return (
              <Pressable
                key={tag}
                onPress={() => setSelectedTag(tag)}
                style={[
                  styles.roundedTagChip,
                  isSelected && styles.activeTagChip,
                ]}
              >
                <Text
                  style={[styles.tagText, isSelected && styles.activeTagText]}
                >
                  {tag}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Renderizado condicional de estado vacío o lista de tarjetas */}
        {filteredNotes.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons
              name="document-text-outline"
              size={56}
              color={colors.textSecondary}
            />
            <Text style={styles.emptyTitle}>No hay apuntes encontrados</Text>
            <Text style={styles.emptySub}>
              Sube tus lecturas o escanea una pizarra para comenzar a generar
              tarjetas de repaso.
            </Text>
          </View>
        ) : (
          <>
            {/* Sección 1: ÚLTIMA LECTURA */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Última Lectura</Text>
              <RecentNoteCard
                course={filteredNotes[0].course}
                title={filteredNotes[0].title}
                summary={filteredNotes[0].summary}
                date={filteredNotes[0].date}
                onPress={() => {}}
              />
            </View>

            {/* Sección 2: TODOS LOS APUNTES */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Todos los Apuntes</Text>
              {filteredNotes.map((note) => (
                <StudyNoteCard
                  key={note.id}
                  course={note.course}
                  title={note.title}
                  summary={note.summary}
                  date={note.date}
                  formatBadge={note.formatBadge}
                  aiBadge={note.aiBadge}
                  onStudy={() =>
                    navigation.navigate("EnfoqueTab", { id: note.id })
                  }
                  onPressCard={() => {}}
                />
              ))}
            </View>
          </>
        )}
      </ScrollView>

      {/* Botón Flotante (FAB) estilo Cápsula totalmente redondeado */}
      <Pressable
        style={styles.roundedFab}
        onPress={() => navigation.navigate("SubirApunte")}
      >
        <Ionicons name="add" size={24} color="#FFFFFF" />
        <Text style={styles.fabText}>Nuevo Apunte</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  container: {
    paddingHorizontal: spacing.md,
    paddingBottom: 110,
    paddingTop: spacing.sm,
  },
  headerTitle: {
    fontSize: fontSize.md,
    fontWeight: "800",
    color: colors.text,
  },
  headerSub: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginBottom: 14,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: fontSize.xs, color: colors.text },

  tagsRow: { marginVertical: 14, flexGrow: 0 },

  // Chip con bordes cápsula 9999px
  roundedTagChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 9999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 8,
  },
  activeTagChip: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tagText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  activeTagText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  section: { marginTop: 14, gap: 10 },
  sectionTitle: {
    fontSize: fontSize.sm,
    fontWeight: "700",
    color: colors.text,
  },
  emptyContainer: { alignItems: "center", paddingVertical: 50, gap: 8 },
  emptyTitle: { fontSize: fontSize.xs, fontWeight: "700", color: colors.text },
  emptySub: {
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: "center",
    paddingHorizontal: 20,
  },

  roundedFab: {
    position: "absolute",
    bottom: 24,
    right: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 9999,
    elevation: 6,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  fabText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: fontSize.xs,
  },
});
