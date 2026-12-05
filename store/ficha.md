# Ficha de la tienda (Google Play)

| Campo                            | Contenido                                                                                  | Límite |
| -------------------------------- | ------------------------------------------------------------------------------------------ | ------ |
| Nombre                           | Stuhbit: planifica y enfócate                                                              | 30     |
| Descripción corta                | Organiza tus bloques de estudio, enfócate con Pomodoro y consulta a un asistente IA.       | 80     |
| Categoría                        | Educación                                                                                  |        |
| Icono de tienda                  | `assets/icon.png` exportado a 512 x 512 (Play) y 1024 x 1024 sin transparencia (App Store) |        |
| Gráfico destacado                | 1024 x 500 (obligatorio en Play)                                                           |        |
| Política de privacidad           | _(URL de GitHub Pages)_                                                                    |        |
| Cuenta de prueba para el revisor | ---- (me van a robar xd)                                                                   |        |

## Descripción larga

Stuhbit te ayuda a organizar tu semana académica y a estudiar sin distracciones.

- **Cronograma:** crea bloques de estudio por curso, día y horario, y sigue su estado (pendiente, en curso, completado).
- **Calendario:** mira tus bloques por día y sincroniza tus asignaturas desde Google Calendar.
- **Modo enfoque:** sesiones con temporizador (Pomodoro) y un comprobante del tiempo enfocado.
- **Apuntes:** guarda notas por asignatura, con texto y fotos.
- **Asistente con IA:** pregunta qué tienes hoy, qué te falta o cómo usar la app, y recibe tarjetas con tus bloques y apuntes.

Inicia sesión con tu correo o con Google.

## Capturas (4, tomadas del build real, con un título corto)

1. Cronograma — "Tu semana, en orden"![](blob:https://web.whatsapp.com/23cb680b-e0e3-4e01-8ad6-3c373c6be8eb)![](blob:https://web.whatsapp.com/23cb680b-e0e3-4e01-8ad6-3c373c6be8eb)![](blob:https://web.whatsapp.com/23cb680b-e0e3-4e01-8ad6-3c373c6be8eb)
2. Modo enfoque — "Estudia sin distraerte"
3. Apuntes — "Tus notas por curso"
4. Asistente IA — "Pregunta y actúa"

## Formularios de datos

Ver `politica-privacidad.md`. Datos recogidos: correo y nombre (cuenta), bloques y apuntes (contenido del
usuario), mensajes del chat (se envían a Google/Firebase AI para generar la respuesta), eventos del calendario
(solo lectura, solo si el usuario sincroniza), registros de errores (Sentry).
