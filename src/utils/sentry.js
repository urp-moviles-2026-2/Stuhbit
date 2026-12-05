// src/utils/sentry.js
import { Platform } from "react-native";
import * as SentryNative from "@sentry/react-native";

const SENTRY_DSN =
  "https://c8496136e4a9a30d52f28f9c03ec3c7e@o4512528095051776.ingest.us.sentry.io/4512528133390336";

// Cargar @sentry/react solo si estamos en la Web
let SentryWeb = null;
if (Platform.OS === "web") {
  SentryWeb = require("@sentry/react");
}

export const initSentry = () => {
  if (Platform.OS === "web" && SentryWeb) {
    SentryWeb.init({
      dsn: SENTRY_DSN,
      tracesSampleRate: 1.0,
    });
  } else {
    SentryNative.init({
      dsn: SENTRY_DSN,
      sendDefaultPii: true,
      enableLogs: true,
      enableInExpoDevelopment: true,
    });
  }
};

export const captureException = (error, context = {}) => {
  if (Platform.OS === "web" && SentryWeb) {
    SentryWeb.captureException(error, context);
  } else {
    SentryNative.captureException(error, context);
  }
};

export const captureMessage = (message, level = "info") => {
  if (Platform.OS === "web" && SentryWeb) {
    SentryWeb.captureMessage(message, level);
  } else {
    SentryNative.captureMessage(message, level);
  }
};

export const wrapApp = (AppContainer) => {
  if (Platform.OS === "web") {
    return AppContainer;
  }
  return SentryNative.wrap(AppContainer);
};
