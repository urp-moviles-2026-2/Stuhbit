import React from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, spacing } from "../../theme";

export const ScreenLayout = ({
  children,
  header,
  scrollable = true,
  contentContainerStyle,
  style,
}) => {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const isLargeScreen = width >= 768;

  const responsiveContainerStyle = [
    styles.responsiveWrapper,
    isLargeScreen && styles.largeScreenConstraint,
  ];

  return (
    <View
      style={[
        styles.root,
        {
          paddingTop: insets.top,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
        style,
      ]}
    >
      {/* Cabecera persistente opcional */}
      {header && <View style={styles.headerWrapper}>{header}</View>}

      {/* Contenido principal adaptativo */}
      {scrollable ? (
        <ScrollView
          style={styles.flexOne}
          contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={responsiveContainerStyle}>{children}</View>
        </ScrollView>
      ) : (
        <View style={[styles.flexOne, styles.staticContent]}>
          <View style={responsiveContainerStyle}>{children}</View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flexOne: {
    flex: 1,
  },
  headerWrapper: {
    width: "100%",
    zIndex: 10,
  },
  scrollContent: {
    paddingVertical: spacing.md ?? 16,
    paddingHorizontal: spacing.md ?? 16,
    flexGrow: 1, // Mantiene la flexibilidad de crecimiento para toques
  },
  staticContent: {
    paddingVertical: spacing.md ?? 16,
    paddingHorizontal: spacing.md ?? 16,
  },
  responsiveWrapper: {
    width: "100%",
    // ⚠️ Se eliminó flex: 1 de este nivel para no romper la altura interna del ScrollView
  },
  largeScreenConstraint: {
    maxWidth: 680,
    alignSelf: "center",
  },
});
