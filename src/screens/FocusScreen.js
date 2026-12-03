// src/screens/FocusScreen.js
import React, { useState } from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useSelector } from "react-redux";

import { colors, spacing } from "../theme";
import { selectAllBlocks } from "../store/scheduleSlice";
import { GlobalHeader } from "../components/organisms/GlobalHeader";
import { FocusIdleView } from "../components/organisms/FocusIdleView";
import { FocusTimerWidget } from "../components/organisms/FocusTimerWidget";
import { FocusSessionModal } from "../components/organisms/FocusSessionModal";
import { Button } from "../components/atoms/Button";

export default function FocusScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();

  const blocks = useSelector(selectAllBlocks);
  const nextBlock = blocks.find((b) => b.status === "pendiente") || null;

  const [activeSession, setActiveSession] = useState(
    route.params?.id ? { title: "Sistemas Móviles", minutes: 45 } : null,
  );
  const [modalVisible, setModalVisible] = useState(false);

  const handleStartPreset = (minutes, label) => {
    setActiveSession({ title: label, minutes });
  };

  const handleSelectNextBlock = (block) => {
    const courseTitle =
      block.curso || block.course || block.nombre || block.title;
    setActiveSession({ title: courseTitle, minutes: 50 });
  };

  const handleFinishSession = () => {
    setModalVisible(true);
  };

  const handleConfirmFinish = () => {
    setModalVisible(false);
    const blockId = route.params?.id || nextBlock?.id || "b1";
    setActiveSession(null);
    navigation.navigate("FocusSuccess", { blockId });
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="dark" translucent backgroundColor="transparent" />
      <GlobalHeader />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {!activeSession ? (
          /* FocusIdleView ya incluye internamente las insignias de ESPACIO ZEN LIBRE */
          <FocusIdleView
            nextBlock={nextBlock}
            onStartPreset={handleStartPreset}
            onSelectNextBlock={handleSelectNextBlock}
            onExplorePending={() => navigation.navigate("CronogramaTab")}
          />
        ) : (
          <View style={styles.activeContainer}>
            <FocusTimerWidget
              secondsLeft={activeSession.minutes * 60}
              blockTag={activeSession.title}
              blockStep="En curso · Bloque Activo"
              objective="Completar lectura y ejercicios prácticos"
              modeName="Modo Enfoque Profundo"
            />
            <Button
              title="Finalizar Sesión"
              onPress={handleFinishSession}
              variant="primary"
              size="lg"
              style={{ marginTop: 24, width: "100%" }}
            />
          </View>
        )}
      </ScrollView>

      <FocusSessionModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onConfirm={handleConfirmFinish}
        subject={activeSession?.title || "Sesión de Enfoque"}
        durationMinutes={activeSession?.minutes || 45}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  container: {
    paddingHorizontal: spacing.md,
    paddingBottom: 40,
    paddingTop: spacing.sm,
  },
  activeContainer: { alignItems: "center", width: "100%", paddingTop: 10 },
});
