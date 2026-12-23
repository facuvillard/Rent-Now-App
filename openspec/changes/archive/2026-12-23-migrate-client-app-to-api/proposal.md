# Proposal

## Why

La app de clientes quedó a medio migrar: imports rotos, campos que la API no envía, login con Google sin sesión en el backend y una recuperación de contraseña que dice funcionar sin hacer nada.

## What Changes

- **BREAKING** Consumir solo el contrato nuevo de la API mediante un cliente tipado; eliminar Firebase.
- Login con Google y recuperación de contraseña reales; registro sin perder datos.
- Disponibilidad, reserva, cancelación, historial, valoraciones y notificaciones conectadas.
- TypeScript, tests y configuración por entorno en Docker.

## Capabilities

### New Capabilities
- `client-session`: acceso y perfil del deportista.
- `client-booking`: búsqueda, reserva y seguimiento de turnos.

### Modified Capabilities

Ninguna.

## Impact

Todo `src/`, build y Docker. Requiere desplegado el cambio `harden-and-complete-api` de rent-now-api.
