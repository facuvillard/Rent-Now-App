## Why

Para reservar una cancha alcanza con buscar, elegir horario y confirmar.

## What Changes

- **BREAKING** Recorrido: lista de complejos con filtro por ciudad y deporte, complejo con sus canchas y horarios, confirmar, mis reservas.
- Se sacan portada, mapa, valoraciones, notificaciones, galería y pestañas de detalle, y login con Google.
- Registro con nombre, apellido, email, teléfono y contraseña.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `client-booking`, `client-session`

## Impact

Necesita el cambio `simplify-to-minimum` de `rent-now-api`. Sale la dependencia de Google Maps.
