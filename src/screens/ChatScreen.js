// src/screens/ChatScreen.js
import React, { useRef, useState } from "react";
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
import { useNavigation } from "@react-navigation/native";
import { preguntar } from "../services/asistente";
import { buscarFuncionalidad } from "../ai/funcionalidades";

// La primera sugerencia debe ser siempre esta (requisito 6 del LAB-07).
const SUGERENCIAS = [
  "¿Qué puedo hacer en esta app?",
  "¿Cómo organizo mis bloques de estudio?",
  "¿Cómo inicio una sesión de enfoque?",
];

const BIENVENIDA = {
  id: "bienvenida",
  sender: "ai",
  text: "¡Hola! Soy tu asistente de estudio Stuhbit. Pregúntame qué puedes hacer en la app.",
};

// El servicio habla en { rol, texto }; la pantalla guarda { sender, text }.
const aHistorial = (mensajes) =>
  mensajes
    .filter((m) => !m.esError)
    .map((m) => ({
      rol: m.sender === "user" ? "usuario" : "asistente",
      texto: m.text,
    }));

export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const [messages, setMessages] = useState([BIENVENIDA]);
  const [inputText, setInputText] = useState("");
  const [cargando, setCargando] = useState(false);
  const listaRef = useRef(null);

  const enviarMensaje = async (texto) => {
    const txt = (texto ?? inputText).trim();
    if (!txt || cargando) return;

    const conPregunta = [
      ...messages,
      { id: `${Date.now()}-u`, sender: "user", text: txt },
    ];
    setMessages(conPregunta);
    setInputText("");
    setCargando(true);

    try {
      const { texto: respuesta, funcionalidades } = await preguntar(
        aHistorial(conPregunta),
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-a`,
          sender: "ai",
          text: respuesta,
          funcionalidades,
        },
      ]);
    } catch (error) {
      console.error("Error del asistente:", error?.code, error?.message);
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-e`,
          sender: "ai",
          esError: true,
          text: "No pude responder en este momento. Inténtalo de nuevo.",
        },
      ]);
    } finally {
      setCargando(false);
    }
  };

  // Cada botón lleva a la pantalla de la funcionalidad (si tiene ruta).
  const abrirFuncionalidad = (id) => {
    const ruta = buscarFuncionalidad(id)?.ruta;
    if (ruta) navigation.navigate(...ruta);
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
          <FlatList
            ref={listaRef}
            data={messages}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.messageList}
            onContentSizeChange={() =>
              listaRef.current?.scrollToEnd({ animated: true })
            }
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
                      item.esError && styles.errorBubble,
                    ]}
                  >
                    <Text
                      style={[
                        styles.bubbleText,
                        isUser ? styles.userBubbleText : styles.aiBubbleText,
                        item.esError && styles.errorText,
                      ]}
                    >
                      {item.text}
                    </Text>
                    {item.funcionalidades
                      ?.map((id) => buscarFuncionalidad(id))
                      .filter((f) => f?.ruta)
                      .map((f) => (
                        <Pressable
                          key={f.id}
                          style={styles.botonAccion}
                          onPress={() => abrirFuncionalidad(f.id)}
                        >
                          <Text style={styles.botonAccionTexto}>
                            {f.titulo}
                          </Text>
                          <Ionicons
                            name="arrow-forward"
                            size={14}
                            color={colors.primary}
                          />
                        </Pressable>
                      ))}
                  </View>
                </View>
              );
            }}
          />

          {cargando && <Text style={styles.escribiendo}>Escribiendo...</Text>}

          {messages.length === 1 && (
            <View style={styles.sugerenciasContainer}>
              {SUGERENCIAS.map((sug) => (
                <Pressable
                  key={sug}
                  style={styles.chipSugerencia}
                  onPress={() => enviarMensaje(sug)}
                >
                  <Text style={styles.chipText}>{sug}</Text>
                </Pressable>
              ))}
            </View>
          )}

          <View
            style={[styles.inputBar, { paddingBottom: insets.bottom || 12 }]}
          >
            <TextInput
              style={styles.input}
              placeholder="Escribe tu consulta..."
              placeholderTextColor={colors.textSecondary}
              value={inputText}
              onChangeText={setInputText}
              maxLength={500}
              editable={!cargando}
              onSubmitEditing={() => enviarMensaje()}
              returnKeyType="send"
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
  errorBubble: {
    backgroundColor: colors.surface,
    borderColor: colors.danger,
  },
  errorText: { color: colors.danger },
  botonAccion: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.background,
  },
  botonAccionTexto: { fontSize: 12, fontWeight: "600", color: colors.primary },
  escribiendo: {
    paddingHorizontal: spacing.md,
    paddingBottom: 8,
    fontSize: 11,
    color: colors.textSecondary,
    fontStyle: "italic",
  },
});
