// src/screens/FocusScreen.js
import React, { useState, useEffect, useRef, useMemo } from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";

import { colors, spacing } from "../theme";
import {
  STATUS,
  selectAllBlocks,
  selectTotalFocusSeconds,
  addFocusSeconds,
} from "../store/scheduleSlice.js";
import { cambiarEstadoBloque } from "../store/scheduleThunks.js";
import { useSesion } from "../context/SesionContext";
import { AppHeader } from "../components/templates/AppHeader";
import { FocusIdleView } from "../components/organisms/FocusIdleView";
import { FocusTimerWidget } from "../components/organisms/FocusTimerWidget";
import { FocusSessionModal } from "../components/organisms/FocusSessionModal";
import { Button } from "../components/atoms/Button";

function formatFocusDuration(totalSeconds = 0) {
  const mins = Math.floor(totalSeconds / 60);
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hours > 0) {
    return `${hours}h ${remMins} min`;
  }
  return `${mins} min`;
}

const MODOS_NOMBRES = {
  pomodoro: "Modo Pomodoro",
  deep: "Modo Enfoque Profundo",
  free: "Modo Libre",
};

export default function FocusScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useDispatch();
  const { usuario } = useSesion();

  const blocks = useSelector(selectAllBlocks);
  const totalFocusSeconds = useSelector(selectTotalFocusSeconds);
  const formattedTotalFocus = useMemo(
    () => formatFocusDuration(totalFocusSeconds),
    [totalFocusSeconds],
  );

  const nextBlock =
    blocks.find((b) => b.status === STATUS.EN_CURSO) ||
    blocks.find((b) => b.status === STATUS.PENDIENTE) ||
    null;

  const [activeSession, setActiveSession] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const committedSessionSecondsRef = useRef(0);

  const commitElapsed = (session) => {
    if (!session) return;
    const elapsed = session.totalSeconds - session.secondsLeft;
    const delta = elapsed - committedSessionSecondsRef.current;
    if (delta > 0) {
      dispatch(addFocusSeconds(delta));
      committedSessionSecondsRef.current = elapsed;
    }
  };

  const startSessionForBlock = ({ blockId, title, minutes, modeName }) => {
    const totalSeconds = minutes * 60;
    committedSessionSecondsRef.current = 0;

    if (blockId) {
      dispatch(cambiarEstadoBloque(blockId, STATUS.EN_CURSO));
    }

    setActiveSession({
      blockId: blockId || null,
      title,
      modeName: modeName || "Modo Enfoque Profundo",
      totalSeconds,
      secondsLeft: totalSeconds,
      isRunning: true,
      completedByTimer: false,
    });
  };

  const blockParamId = route.params?.id;
  const paramMinutes = route.params?.minutes || 45;
  const paramMode = route.params?.mode || "pomodoro";

  // Efecto que reacciona a los parámetros recibidos por navegación
  useEffect(() => {
    if (!blockParamId) return;

    if (!activeSession) {
      const block = blocks.find((b) => b.id === blockParamId);
      const title = block?.course || block?.title || "Sesión de Enfoque";
      const modeName = MODOS_NOMBRES[paramMode] || "Modo Enfoque Profundo";

      startSessionForBlock({
        blockId: blockParamId,
        title,
        minutes: paramMinutes,
        modeName,
      });
    }

    navigation.setParams({
      id: undefined,
      mode: undefined,
      minutes: undefined,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blockParamId]);

  // Temporizador Pomodoro real
  useEffect(() => {
    if (!activeSession?.isRunning) return;

    const interval = setInterval(() => {
      setActiveSession((prev) => {
        if (!prev || !prev.isRunning) return prev;

        if (prev.secondsLeft <= 1) {
          clearInterval(interval);
          return {
            ...prev,
            secondsLeft: 0,
            isRunning: false,
            completedByTimer: true,
          };
        }

        return {
          ...prev,
          secondsLeft: prev.secondsLeft - 1,
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [activeSession?.isRunning]);

  // Si el tiempo llega a 0 automáticamente
  useEffect(() => {
    if (!activeSession?.completedByTimer) return;

    commitElapsed(activeSession);

    if (activeSession.blockId) {
      dispatch(cambiarEstadoBloque(activeSession.blockId, STATUS.COMPLETADO));
    }

    setModalVisible(true);
  }, [activeSession?.completedByTimer]);

  const handleStartPreset = (minutes, label) => {
    startSessionForBlock({
      blockId: nextBlock?.id || null,
      title: label,
      minutes,
      modeName: "Modo Enfoque Profundo",
    });
  };

  const handleSelectNextBlock = (block) => {
    const courseTitle =
      block.curso || block.course || block.nombre || block.title;
    startSessionForBlock({
      blockId: block.id,
      title: courseTitle,
      minutes: 50,
      modeName: "Modo Enfoque Profundo",
    });
  };

  const handleTogglePause = () => {
    if (!activeSession) return;
    if (activeSession.isRunning) {
      commitElapsed(activeSession);
    }
    setActiveSession((prev) =>
      prev ? { ...prev, isRunning: !prev.isRunning } : null,
    );
  };

  const handleFinishSession = () => {
    if (!activeSession) return;
    commitElapsed(activeSession);
    setActiveSession((prev) => (prev ? { ...prev, isRunning: false } : null));
    setModalVisible(true);
  };

  const elapsedMinutes = activeSession
    ? Math.max(
        1,
        Math.round(
          (activeSession.totalSeconds - activeSession.secondsLeft) / 60,
        ),
      )
    : 45;

  const handleConfirmFinish = () => {
    const targetBlockId = activeSession?.blockId || nextBlock?.id || null;

    if (activeSession?.blockId) {
      dispatch(cambiarEstadoBloque(activeSession.blockId, STATUS.COMPLETADO));
    }

    committedSessionSecondsRef.current = 0;
    setModalVisible(false);
    setActiveSession(null);
    navigation.navigate("FocusSuccess", {
      blockId: targetBlockId,
      minutes: elapsedMinutes,
    });
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="dark" translucent backgroundColor="transparent" />
      <AppHeader
        appName="Stuhbit"
        currentScreenTitle="Enfoque"
        userName={usuario?.nombre || "Estudiante"}
        onAvatarPress={() => navigation.navigate("ProfileMenu")}
        onChatPress={() => navigation.navigate("Chat")}
      />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {!activeSession ? (
          <FocusIdleView
            nextBlock={nextBlock}
            focusedSeconds={totalFocusSeconds}
            focusedLabel={formattedTotalFocus}
            onStartPreset={handleStartPreset}
            onSelectNextBlock={handleSelectNextBlock}
            onExplorePending={() => navigation.navigate("CronogramaTab")}
          />
        ) : (
          <View style={styles.activeContainer}>
            <FocusTimerWidget
              secondsLeft={activeSession.secondsLeft}
              blockTag={activeSession.title}
              blockStep={
                activeSession.isRunning
                  ? "En curso · Bloque Activo"
                  : "En curso · En Pausa"
              }
              objective="Completar lectura y ejercicios prácticos"
              modeName={activeSession.modeName}
              showProgressPercent={false}
            />

            <Button
              title={
                activeSession.isRunning ? "Pausar Sesión" : "Reanudar Sesión"
              }
              onPress={handleTogglePause}
              variant="secondary"
              size="lg"
              style={{ marginTop: 16, width: "100%" }}
            />

            <Button
              title="Finalizar Sesión"
              onPress={handleFinishSession}
              variant="primary"
              size="lg"
              style={{ marginTop: 12, width: "100%" }}
            />
          </View>
        )}
      </ScrollView>

      <FocusSessionModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onConfirm={handleConfirmFinish}
        subject={activeSession?.title || "Sesión de Enfoque"}
        durationMinutes={elapsedMinutes}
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
