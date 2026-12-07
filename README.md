# Stuhbit

App móvil para organizar el horario de estudio, guardar apuntes, sincronizar con Google Calendar y consultar a un asistente con IA.
Proyecto final del curso IF-1103 · Ing. Ronald Requena.

**Descargar APK (Android):** [expo.dev/accounts/requiemrc/projects/Stuhbit-nuevo/builds/aac25251-cb2e-48ef-80a7-f1a2c9bc85bb](https://expo.dev/accounts/requiemrc/projects/Stuhbit-nuevo/builds/aac25251-cb2e-48ef-80a7-f1a2c9bc85bb)

## Contenido

1. [Tecnologías](#tecnologías)
2. [Instalación y ejecución local](#instalación-y-ejecución-local)
3. [Pipeline de EAS Build](#pipeline-de-eas-build)
4. [Uso de la aplicación](#uso-de-la-aplicación)
5. [Screenshots](#screenshots)
6. [Documentación adicional](#documentación-adicional)

## Tecnologías

| Capa                  | Herramienta                     |
| --------------------- | ------------------------------- |
| App móvil             | Expo SDK 58 · React Native 0.88 |
| Navegación            | React Navigation 7              |
| Estado                | Redux Toolkit                   |
| Autenticación y datos | Supabase                        |
| Asistente IA          | Firebase AI Logic (Gemini)      |
| Formularios           | React Hook Form · Zod           |
| Monitoreo             | Sentry                          |

## Instalación y ejecución local

Requisitos: [Node.js](https://nodejs.org) 20 o superior, Git y la app **Expo Go** en el celular (o un emulador Android).

```bash
git clone <URL-DEL-REPOSITORIO>
cd <carpeta-del-repositorio>
npm install
```

Crea el archivo `.env` a partir de la plantilla y completa los valores (`.env` no se sube a Git):

```bash
cp .env.example .env
```

| Variable                                                                 | Qué es                                         |
| ------------------------------------------------------------------------ | ---------------------------------------------- |
| `EXPO_PUBLIC_SUPABASE_URL`                                               | URL del proyecto Supabase                      |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY`                                          | Clave anon de Supabase (nunca la service role) |
| `EXPO_PUBLIC_FIREBASE_API_KEY`, `_AUTH_DOMAIN`, `_PROJECT_ID`, `_APP_ID` | Configuración web de Firebase (AI Logic)       |
| `EXPO_PUBLIC_GEMINI_MODEL`                                               | Modelo del chat (opcional)                     |

Ejecutar:

```bash
npx expo start
```

Escanea el QR con Expo Go. Notas:

- En Expo Go no se ven el icono ni el splash propios; solo en el APK.
- El login con Google usa el esquema `stuhbit-nuevo://`, así que requiere el APK o un build de desarrollo.
- Para probar el chat sin gastar cuota de IA: `EXPO_PUBLIC_CHAT_AGENT=demo`.

## Pipeline de EAS Build

El APK se genera en la nube con [EAS Build](https://docs.expo.dev/build/introduction/). Resumen:

```bash
npm install --global eas-cli
eas login
eas init                                  # vincula el proyecto con tu cuenta de Expo
npx expo-doctor                           # diagnóstico previo
eas build --platform android --profile preview
```

| Perfil        | Resultado                          | Uso                              |
| ------------- | ---------------------------------- | -------------------------------- |
| `development` | APK con dev client                 | Desarrollo con librerías nativas |
| `preview`     | **APK** instalable por enlace o QR | Pruebas y exposición             |
| `production`  | AAB firmado                        | Google Play                      |

Las variables de entorno deben crearse en EAS para cada perfil (EAS no sube el `.env`):

```bash
eas env:create --environment preview --name EXPO_PUBLIC_SUPABASE_URL --value "https://xxxx.supabase.co" --visibility plaintext
```

Si no hay token de Sentry, crea también `SENTRY_DISABLE_AUTO_UPLOAD=true`, o el build falla al subir los source maps.

Detalle completo (variables, Google OAuth, responsables de credenciales, checklist): [README de despliegue.md](./DESPLIEGUE.md).

## Uso de la aplicación

1. **Crear cuenta o iniciar sesión.** Con correo y contraseña, o con Google. Los formularios avisan bajo cada campo si algo está mal escrito.
2. **Horario.** Crea bloques de estudio por día, con curso, hora de inicio y fin, prioridad y notas.
3. **Apuntes.** Sube y consulta notas de tus cursos.
4. **Sincronizar calendario.** Desde la pantalla de sincronización, conecta tu cuenta de Google y envía los bloques a Google Calendar.
5. **Chat con IA.** Pregunta sobre tu horario y recibe respuestas con tarjetas interactivas.
6. **Perfil y ajustes.** Cierra sesión o revisa tu información desde el menú de perfil.

> Contactar a [@Requiemrc](https://github.com/Requiemrc) para poder ser registrado en la lista de testers

## Screenshots

| Inicio de sesión                     | Cronograma                                  | Calendario                                     |
| ------------------------------------ | ------------------------------------------- | ---------------------------------------------- |
| ![Login](docs/screenshots/Login.png) | ![Horario](docs/screenshots/Cronograma.png) | ![Calendario](docs/screenshots/Calendario.png) |

| Apuntes                                  | Enfoque                               | Perfil                                 |
| ---------------------------------------- | ------------------------------------- | -------------------------------------- |
| ![Apuntes](docs/screenshots/Apuntes.png) | ![Chat](docs/screenshots/Enfoque.png) | ![Perfil](docs/screenshots/Perfil.png) |

## Documentación adicional

- [Despliegue y credenciales](<./README de despliegue.md>)
- [Política de privacidad](./store/politicas-privacidad.md)
- [Ficha de la tienda](./store/ficha.md)

## Equipo

[@Zoundrei](https://github.com/Zoundrei)

[@Diego-Espinoza-URP](https://github.com/Diego-Espinoza-URP)

[@Requiemrc](https://github.com/Requiemrc)
