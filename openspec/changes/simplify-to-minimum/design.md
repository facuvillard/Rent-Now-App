## Context

React + TypeScript con cliente generado desde `openapi.json`.

## Goals / Non-Goals

**Goals:** reservar en la menor cantidad de pasos.
**Non-Goals:** rediseño visual.

## Decisions

- **Sin mapa:** la lista muestra la dirección y un link para abrirla en Google Maps (no requiere clave).
- **Ver sin cuenta:** el catálogo y los horarios son públicos; se pide ingresar al confirmar.
- **Confirmación** en un diálogo sobre la misma página del complejo.
- **`/`** es la lista de complejos.

## Risks / Trade-offs

- Sin mapa cuesta comparar por cercanía → se filtra por ciudad.
