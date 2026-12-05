import React, { useEffect } from "react";
import * as SplashScreen from "expo-splash-screen";
import { createStaticNavigation } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import Ionicons from "@expo/vector-icons/Ionicons";

// Redux & Store
import { Provider } from "react-redux";
import { store } from "./src/store/index.js";
import { hydrateBlocks } from "./src/store/scheduleSlice.js";
import {
  cargarBloques,
  suscribirPersistencia,
} from "./src/store/persistencia.js";

// Context de Sesión
import { SesionProvider, useSesion } from "./src/context/SesionContext.js";

// Pantallas principales
import ScheduleScreen from "./src/screens/ScheduleScreen.js";
import CalendarScreen from "./src/screens/CalendarScreen.js";
import NotesScreen from "./src/screens/NotesScreen.js";
import FocusScreen from "./src/screens/FocusScreen.js";
import SettingsScreen from "./src/screens/SettingsScreen.js";
import BlockDetailScreen from "./src/screens/BlockDetailScreen.js";
import UploadNoteModal from "./src/screens/UploadNoteModal.js";
import ScheduleBlockModal from "./src/screens/ScheduleBlockModal.js";
import ProfileMenuModal from "./src/screens/ProfileMenuModal.js";
import ProfileScreen from "./src/screens/ProfileScreen.js";
import LoginScreen from "./src/screens/LoginScreen.js";
import RegisterScreen from "./src/screens/RegisterScreen.js";
import FocusSuccessScreen from "./src/screens/FocusSuccessScreen.js";
import ContactoScreen from "./src/screens/ContactoScreen.js";
import ChatScreen from "./src/screens/ChatScreen.js";
import SyncCalendarScreen from "./src/screens/SyncCalendarScreen.js";
import NoteDetailScreen from "./src/screens/NoteDetailScreen.js";

import { colors } from "./src/theme/colors.js";
import ErrorBoundary from "./src/components/ErrorBoundary.js";

import { initSentry, wrapApp } from "./src/utils/sentry.js";

initSentry();

const useEstaLogueado = () => useSesion().estaLogueado;
const useNoEstaLogueado = () => !useSesion().estaLogueado;

const CronogramaStack = createNativeStackNavigator({
  screenOptions: { headerShown: false },
  screens: { Cronograma: { screen: ScheduleScreen } },
});

const ApuntesStack = createNativeStackNavigator({
  screenOptions: { headerShown: false },
  screens: {
    Apuntes: { screen: NotesScreen },
  },
});

const CalendarioStack = createNativeStackNavigator({
  screenOptions: { headerShown: false },
  screens: { Calendario: { screen: CalendarScreen } },
});

const FocusStack = createNativeStackNavigator({
  screenOptions: { headerShown: false },
  screens: {
    Enfoque: { screen: FocusScreen },
    FocusSuccess: {
      screen: FocusSuccessScreen,
      options: { headerShown: true, title: "Comprobante de Enfoque" },
    },
  },
});

const MainTabs = createBottomTabNavigator({
  screenOptions: {
    headerShown: false,
    tabBarActiveTintColor: colors.primary,
    tabBarInactiveTintColor: "#94A3B8",
  },
  screens: {
    CronogramaTab: {
      screen: CronogramaStack,
      options: {
        title: "Cronograma",
        tabBarIcon: ({ color, size }) => (
          <Ionicons name="time-outline" color={color} size={size} />
        ),
      },
    },
    CalendarioTab: {
      screen: CalendarioStack,
      options: {
        title: "Calendario",
        tabBarIcon: ({ color, size }) => (
          <Ionicons name="calendar-outline" color={color} size={size} />
        ),
      },
    },
    ApuntesTab: {
      screen: ApuntesStack,
      options: {
        title: "Apuntes",
        tabBarIcon: ({ color, size }) => (
          <Ionicons name="folder-outline" color={color} size={size} />
        ),
      },
    },
    EnfoqueTab: {
      screen: FocusStack,
      options: {
        title: "Enfoque",
        tabBarIcon: ({ color, size }) => (
          <Ionicons name="timer-outline" color={color} size={size} />
        ),
      },
    },
  },
});

const RootStack = createNativeStackNavigator({
  screens: {
    Main: {
      if: useEstaLogueado,
      screen: MainTabs,
      options: { headerShown: false },
    },
    Login: {
      if: useNoEstaLogueado,
      screen: LoginScreen,
      options: { headerShown: false },
    },
    Registro: {
      if: useNoEstaLogueado,
      screen: RegisterScreen,
      options: { headerShown: false },
    },
    SubirApunte: {
      if: useEstaLogueado,
      screen: UploadNoteModal,
      options: { presentation: "modal", title: "Subir Apunte" },
    },
    AgendarBloque: {
      if: useEstaLogueado,
      screen: ScheduleBlockModal,
      options: {
        presentation: "transparentModal",
        animation: "slide_from_bottom",
        headerShown: false,
        title: "Agendar Bloque",
      },
    },

    // 1. MODAL TRANSPARENTE DIRECTO (Igual que AgendarBloque)
    ProfileMenu: {
      if: useEstaLogueado,
      screen: ProfileMenuModal,
      options: {
        presentation: "transparentModal",
        animation: "slide_from_bottom",
        headerShown: false,
        contentStyle: { backgroundColor: "transparent" },
      },
    },

    // 2. PANTALLAS COMPLETAS DE PERFIL
    Perfil: {
      if: useEstaLogueado,
      screen: ProfileScreen,
      options: { headerShown: false },
    },
    Settings: {
      if: useEstaLogueado,
      screen: SettingsScreen,
      options: { headerShown: false },
    },
    ContactoFeedback: {
      if: useEstaLogueado,
      screen: ContactoScreen,
      options: { headerShown: false },
    },

    FocusSuccess: {
      if: useEstaLogueado,
      screen: FocusSuccessScreen,
      options: { headerShown: false },
    },
    Chat: {
      if: useEstaLogueado,
      screen: ChatScreen,
      options: { title: "Asistente IA Stuhbit" },
    },
    DetalleBloque: {
      if: useEstaLogueado,
      screen: BlockDetailScreen,
      options: ({ route }) => ({
        headerShown: true,
        title: `Detalle del Bloque #${route.params?.id ?? ""}`,
        headerBackTitleVisible: false,
      }),
    },
    SyncCalendar: {
      if: useEstaLogueado,
      screen: SyncCalendarScreen,
      options: {
        headerShown: true,
        title: "Sincronizar Calendario",
        headerBackTitleVisible: false,
      },
    },
    DetalleApunte: {
      if: useEstaLogueado,
      screen: NoteDetailScreen,
      options: {
        headerShown: false,
      },
    },
  },
});

const Navigation = createStaticNavigation(RootStack);

suscribirPersistencia(store);

// El splash nativo (configurado en app.json) se queda visible hasta que el SDK
// restaura la sesión guardada: así no se ve el Login un instante cuando el
// usuario ya tenía sesión.
SplashScreen.preventAutoHideAsync().catch(() => {});

function Raiz() {
  const { cargando } = useSesion();

  useEffect(() => {
    if (!cargando) SplashScreen.hideAsync().catch(() => {});
  }, [cargando]);

  if (cargando) return null;
  return <Navigation />;
}

export default wrapApp(function App() {
  useEffect(() => {
    cargarBloques().then((items) => {
      if (items) {
        store.dispatch(hydrateBlocks(items));
      }
    });
  }, []);

  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <Provider store={store}>
          <SesionProvider>
            <StatusBar style="dark" />
            <Raiz />
          </SesionProvider>
        </Provider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
});
