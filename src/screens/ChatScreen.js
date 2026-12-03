// src/screens/ChatScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { colors, palette, spacing, fontSize, radius } from "../theme";

const SUGERENCIAS = [
  "¿Qué puedo hacer en esta app?",
  "¿Cómo organizo mis bloques de estudio?",
  "Recomiéndame una técnica de enfoque",
];

// Función mock para simular la respuesta de la IA localmente
const responderAsistenteMock = async (mensaje) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const lower = mensaje.toLowerCase();
      if (
        lower.includes("tecnica") ||
        lower.includes("enfoque") ||
        lower.includes("pomodoro")
      ) {
        resolve(
          "Te sugiero usar la técnica Pomodoro: 25 minutos de estudio intenso seguidos de 5 minutos de descanso. ¡Puedes iniciar una sesión desde la pestaña 'Enfoque'!",
        );
      } else if (lower.includes("bloque") || lower.includes("cronograma")) {
        resolve(
          "En la pestaña 'Cronograma' puedes agendar bloques de estudio por asignatura, prioridad y horario para no saturar tu día.",
        );
      } else {
        resolve(
          "¡Hola! Soy el asistente virtual de Stuhbit. Puedo ayudarte a planificar tus horarios, organizar tus apuntes o darte consejos de estudio.",
        );
      }
    }, 800);
  });
};

export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState([
    {
      id: "m1",
      sender: "ai",
      text: "¡Hola! Soy tu asistente de estudio Stuhbit. ¿En qué te puedo ayudar hoy?",
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [cargando, setCargando] = useState(false);

  const enviarMensaje = async (texto) => {
    const txt = texto || inputText;
    if (!txt.trim() || cargando) return;

    const userMsg = {
      id: Date.now().toString(),
      sender: "user",
      text: txt.trim(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!texto) setInputText("");
    setCargando(true);

    try {
      const respuestaTexto = await responderAsistenteMock(txt);
      const aiMsg = {
        id: (Date.now() + 1).toString(),
        sender: "ai",
        text: respuestaTexto,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      const errorMsg = {
        id: (Date.now() + 1).toString(),
        sender: "ai",
        text: "Lo siento, ocurrió un problema al procesar tu mensaje.",
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setCargando(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" translucent backgroundColor="transparent" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View
          style={[styles.container, { paddingTop: insets.top + spacing.xs }]}
        >
          {/* Lista de Mensajes */}
          <FlatList
            data={messages}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.messageList}
            renderItem={({ item }) => {
              const isUser = item.sender === "user";
              return (
                <View
                  style={[
                    styles.bubbleWrapper,
                    isUser ? styles.userWrapper : styles.aiWrapper,
                  ]}
                >
                  <View
                    style={[
                      styles.bubble,
                      isUser ? styles.userBubble : styles.aiBubble,
                    ]}
                  >
                    <Text
                      style={[
                        styles.bubbleText,
                        isUser ? styles.userBubbleText : styles.aiBubbleText,
                      ]}
                    >
                      {item.text}
                    </Text>
                  </View>
                </View>
              );
            }}
          />

          {/* Sugerencias Rápidas */}
          {messages.length < 3 && (
            <View style={styles.sugerenciasContainer}>
              {SUGERENCIAS.map((sug, i) => (
                <Pressable
                  key={i}
                  style={styles.chipSugerencia}
                  onPress={() => enviarMensaje(sug)}
                >
                  <Text style={styles.chipText}>{sug}</Text>
                </Pressable>
              ))}
            </View>
          )}

          {/* Caja de Texto para enviar */}
          <View
            style={[styles.inputBar, { paddingBottom: insets.bottom || 12 }]}
          >
            <TextInput
              style={styles.input}
              placeholder="Escribe tu consulta..."
              placeholderTextColor={colors.textSecondary}
              value={inputText}
              onChangeText={setInputText}
            />
            <Pressable
              style={[
                styles.sendButton,
                (!inputText.trim() || cargando) && styles.sendButtonDisabled,
              ]}
              onPress={() => enviarMensaje()}
              disabled={!inputText.trim() || cargando}
            >
              <Ionicons name="send" size={18} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1 },
  messageList: { paddingHorizontal: spacing.md, paddingBottom: 16 },
  bubbleWrapper: { marginBottom: 12, flexDirection: "row" },
  userWrapper: { justifyContent: "flex-end" },
  aiWrapper: { justifyContent: "flex-start" },
  bubble: {
    maxWidth: "80%",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.md,
  },
  userBubble: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 2,
  },
  aiBubble: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: 2,
  },
  bubbleText: { fontSize: fontSize.xs, lineHeight: 18 },
  userBubbleText: { color: "#FFFFFF" },
  aiBubbleText: { color: colors.text },
  sugerenciasContainer: {
    paddingHorizontal: spacing.md,
    marginBottom: 8,
    gap: 6,
  },
  chipSugerencia: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
    alignSelf: "flex-start",
  },
  chipText: { fontSize: 11, color: colors.primary, fontWeight: "600" },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingTop: 8,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  input: {
    flex: 1,
    height: 40,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    fontSize: fontSize.xs,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  sendButtonDisabled: {
    backgroundColor: palette.neutral[300],
  },
});
