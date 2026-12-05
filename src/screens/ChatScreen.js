// src/screens/ChatScreen.js
import React, { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  FlatList,
} from "react-native";
import { useDispatch } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { useHeaderHeight } from "@react-navigation/elements";
import KeyboardAvoid from "../components/KeyboardAvoid";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { colors, palette, spacing, fontSize, radius } from "../theme";
import { STATUS } from "../store/scheduleSlice";
import { cambiarEstadoBloque } from "../store/scheduleThunks";
import { buscarFuncionalidad } from "../ai/funcionalidades";
import { useChatAgent } from "../a2ui/useChatAgent";
import A2UISurface from "../a2ui/A2UISurface";

// La primera sugerencia debe ser siempre esta (requisito 6 del LAB-07).
const SUGERENCIAS = [
  "¿Qué puedo hacer en esta app?",
  "¿Qué tengo pendiente?",
  "¿Cómo voy con mi progreso?",
];

export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation();
  const reduxDispatch = useDispatch();
  const listaRef = useRef(null);
  const [inputText, setInputText] = useState("");

  // La conversación (mensajes, superficies, historial y datos) vive en el hook.
  const chat = useChatAgent();
  const {
    messages,
    surfaces,
    blocks,
    notes,
    isThinking,
    notesLoading,
    canSend,
  } = chat;

  const enviar = (texto) => {
    const txt = (texto ?? inputText).trim();
    if (!txt || !canSend) return;
    setInputText("");
    chat.sendText(txt);
  };

  // Las acciones que la app conoce se resuelven aquí; el resto vuelve al
  // agente como un nuevo turno. El `context` lo escribe el agente, así que
  // solo se actúa si el id es de un bloque o apunte que la app tiene.
  const handleAction = (action) => {
    const block = blocks.find((b) => b.id === action.context?.blockId);
    const note = notes.find((n) => n.id === action.context?.noteId);

    switch (action.name) {
      case "openBlock":
        if (block) navigation.navigate("DetalleBloque", { id: block.id });
        break;
      case "startFocus":
        if (block) {
          navigation.navigate("Main", {
            screen: "EnfoqueTab",
            params: {
              screen: "Enfoque",
              params: { id: block.id, mode: block.focusMode },
            },
          });
        }
        break;
      case "completeBlock":
        if (!block) break;
        if (block.status === STATUS.COMPLETADO) {
          chat.notify(`«${block.title}» ya estaba completado.`);
        } else {
          reduxDispatch(cambiarEstadoBloque(block.id, STATUS.COMPLETADO));
          chat.notify(`Listo, marqué «${block.title}» como completado.`);
        }
        break;
      case "openNote":
        if (note) navigation.navigate("DetalleApunte", { id: note.id });
        break;
      case "openFeature": {
        const ruta = buscarFuncionalidad(action.context?.featureId)?.ruta;
        if (ruta) navigation.navigate(...ruta);
        break;
      }
      default:
        chat.sendAction(action);
    }
  };

  const renderMessage = ({ item }) => {
    const isUser = item.sender === "user";
    const surface = item.surfaceId ? surfaces[item.surfaceId] : null;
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
            surface && styles.bubbleConInterfaz,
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
          {surface && (
            <View style={styles.superficie}>
              <A2UISurface
                surface={surface}
                surfaceId={item.surfaceId}
                host={{ blocks, notes }}
                onAction={handleAction}
              />
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" translucent backgroundColor="transparent" />
      <KeyboardAvoid offset={headerHeight}>
        <View style={[styles.container, { paddingTop: spacing.xs }]}>
          <FlatList
            ref={listaRef}
            data={messages}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.messageList}
            renderItem={renderMessage}
            // FlatList solo vuelve a dibujar las filas si cambian sus datos.
            // Las tarjetas leen bloques y apuntes: sin esto, una tarjeta vieja
            // seguiría mostrando "Pendiente" tras completar el bloque.
            extraData={[blocks, notes, surfaces]}
            onContentSizeChange={() =>
              listaRef.current?.scrollToEnd({ animated: true })
            }
          />

          {(isThinking || notesLoading) && (
            <Text style={styles.estado}>
              {notesLoading ? "Cargando tus datos..." : "Escribiendo..."}
            </Text>
          )}

          {messages.length === 1 && (
            <View style={styles.sugerenciasContainer}>
              {SUGERENCIAS.map((sug) => (
                <Pressable
                  key={sug}
                  style={[
                    styles.chipSugerencia,
                    !canSend && styles.deshabilitado,
                  ]}
                  disabled={!canSend}
                  onPress={() => enviar(sug)}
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
              editable={!isThinking}
              onSubmitEditing={() => enviar()}
              returnKeyType="send"
            />
            <Pressable
              style={[
                styles.sendButton,
                (!inputText.trim() || !canSend) && styles.sendButtonDisabled,
              ]}
              onPress={() => enviar()}
              disabled={!inputText.trim() || !canSend}
            >
              <Ionicons name="send" size={18} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoid>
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
  // Con interfaz dentro, la burbuja usa casi todo el ancho.
  bubbleConInterfaz: { width: "92%", maxWidth: "92%" },
  superficie: { marginTop: spacing.sm },
  userBubble: { backgroundColor: colors.primary, borderBottomRightRadius: 2 },
  aiBubble: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: 2,
  },
  errorBubble: { borderColor: colors.danger },
  errorText: { color: colors.danger },
  bubbleText: { fontSize: fontSize.xs, lineHeight: 18 },
  userBubbleText: { color: "#FFFFFF" },
  aiBubbleText: { color: colors.text },
  estado: {
    paddingHorizontal: spacing.md,
    paddingBottom: 8,
    fontSize: 11,
    color: colors.textSecondary,
    fontStyle: "italic",
  },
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
    borderRadius: radius.pill,
    alignSelf: "flex-start",
  },
  deshabilitado: { opacity: 0.5 },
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
  sendButtonDisabled: { backgroundColor: palette.neutral[300] },
});
