import React, { useMemo } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { FocusReceiptCard } from "../components/organisms/FocusReceiptCard";
import { selectBlockById } from "../store/scheduleSlice";
import { palette, spacing } from "../theme";

const dos = (n) => String(n).padStart(2, "0");

export default function FocusSuccessScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const blockId = route.params?.blockId;
  const block = useSelector(selectBlockById(blockId));

  // Fecha y hora reales del momento en que se abre el comprobante
  const fecha = useMemo(() => {
    const ahora = new Date();
    return `Hoy, ${dos(ahora.getHours())}:${dos(ahora.getMinutes())}`;
  }, []);

  const horario =
    block?.startTime && block?.endTime
      ? `${block.startTime} – ${block.endTime}`
      : undefined;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <FocusReceiptCard
        title={block?.title}
        course={block?.course}
        date={fecha}
        day={block?.day}
        schedule={horario}
        notes={block?.notes}
        onReturnSchedule={() => navigation.navigate("CronogramaTab")}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.md ?? 16,
    backgroundColor: palette.white,
  },
});
