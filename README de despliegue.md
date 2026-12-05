# Despliegue de Stuhbit

## Cómo se compila

Requisitos: cuenta en [expo.dev](https://expo.dev) y Node instalado.

```bash
npm install --global eas-cli
eas login
eas init --id 764ff0eb-93b6-4364-86e1-38019a3c6f0b   # vincula el proyecto (agrega projectId a app.json)

npx expo install expo-splash-screen   # una sola vez: lo usan App.js y el plugin de app.json
npx expo install --check              # versiones compatibles con el SDK
npx expo-doctor                       # diagnóstico antes de gastar un build

eas build --platform android --profile preview      # APK para pruebas y exposición
eas build --platform android --profile production   # AAB para Google Play
```

| Perfil        | Resultado                          | Uso                                 |
| ------------- | ---------------------------------- | ----------------------------------- |
| `development` | APK con dev client                 | Desarrollo con librerías nativas    |
| `preview`     | **APK** instalable por enlace o QR | Pruebas y exposición                |
| `production`  | AAB firmado                        | Google Play (no se instala directo) |

Al terminar, EAS entrega un enlace y un QR para descargar el `.apk`. En el teléfono hay que permitir
"instalar apps de orígenes desconocidos". Si se acaba la cuota gratuita: `eas build --local`.

## Variables de entorno

Plantilla en `.env.example`. En local van en `.env` (ignorado por Git). **EAS no sube `.env`**: cada variable
debe existir en el entorno del perfil (`preview`, `production`):

```bash
eas env:create --environment preview --name EXPO_PUBLIC_SUPABASE_URL --value "https://xxxx.supabase.co" --visibility plaintext
```

| Variable                                                                 | Qué es                                                    | ¿Secreta?                     |
| ------------------------------------------------------------------------ | --------------------------------------------------------- | ----------------------------- |
| `EXPO_PUBLIC_SUPABASE_URL`                                               | URL del proyecto Supabase                                 | No (pública)                  |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY`                                          | Clave anon; la seguridad está en las políticas RLS        | No (pública)                  |
| `EXPO_PUBLIC_FIREBASE_API_KEY`, `_AUTH_DOMAIN`, `_PROJECT_ID`, `_APP_ID` | Config web de Firebase (solo AI Logic)                    | No (pública)                  |
| `EXPO_PUBLIC_GEMINI_MODEL`                                               | Modelo del chat (opcional)                                | No                            |
| `SENTRY_AUTH_TOKEN`                                                      | Subida de sourcemaps a Sentry                             | **Sí** (visibilidad `secret`) |
| `SENTRY_DISABLE_AUTO_UPLOAD=true`                                        | Úsala si no hay token de Sentry; evita que falle el build | No                            |

Todo `EXPO_PUBLIC_*` queda dentro del APK y se puede leer descompilándolo. Nunca poner ahí la service role
de Supabase ni claves privadas.

## Google (login y sincronizar calendario)

- Supabase → Authentication → URL Configuration → Redirect URLs: agregar `stuhbit-nuevo://**`.
- Google Cloud: activar **Google Calendar API**; el URI autorizado es el callback de Supabase
  (`https://<proyecto>.supabase.co/auth/v1/callback`). No hace falta SHA-1 (el login usa el navegador).
- Pantalla de consentimiento: en _Testing_ solo entran los usuarios de prueba (máx. 100); publicada, entra
  cualquiera, pero los permisos de calendario muestran "Google no ha verificado esta app".

## Quién tiene las credenciales

| Credencial                                               | Responsable |
| -------------------------------------------------------- | ----------- |
| Cuenta Expo / EAS (keystore de Android generada por EAS) | Francisco   |
| Proyecto Supabase                                        | Francisco   |
| Proyecto Firebase (AI Logic)                             | Francisco   |
| Google Cloud (OAuth)                                     | Francisco   |
| Sentry                                                   | Francisco   |

## Qué va por EAS Update y qué exige build nuevo

EAS Update **no está configurado** (requiere `expo-updates`). Si se activa:

- Por aire (JS): lógica, validaciones, textos, estilos, pantallas.
- Build nuevo: librerías nativas, permisos, iconos, splash, `app.json`, cambio de SDK.

## Antes de entregar

- [ ] APK `preview` instalado en 2 celulares distintos
- [ ] Login con correo, registro y Google funcionan con una cuenta que no es de los desarrolladores
- [ ] Sincronizar calendario y chat funcionan en el APK
- [ ] Icono y splash propios se ven (en Expo Go no se ven)
- [ ] `store/` completo y política de privacidad publicada (GitHub Pages)
