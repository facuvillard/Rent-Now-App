## Context

React + Material UI: `ComplexList`, `ComplexPage` (fecha y turno en la URL), `ConfirmDialog`, `MyBookings`, `Layout`.
Diseño de origen: `docs/superpowers/specs/2026-12-23-ux-mobile-design.md` (carpeta `Projects`).

## Goals / Non-Goals

**Goals:** reservar desde 360 px sin explicación; áreas táctiles de 44 px.
**Non-Goals:** precio "desde" en la lista (pediría las canchas de cada complejo), cambios de API, modo oscuro.

## Decisions

- **Tira de días:** 14 días desde hoy con scroll propio, más "Otra fecha". La fecha sigue en la URL.
- **Grupos:** Mañana (antes de 12), Tarde (de 12 a antes de 19), Noche (19 en adelante y los que pasan la medianoche).
- **Hoja inferior:** el mismo diálogo, anclado abajo por debajo de 600 px.
- **Fondo sin foto:** la imagen del deporte que ya existe (`sportImage`) sobre fondo oscuro.
- **Tema:** el mismo `theme.ts` que el panel.

## Risks / Trade-offs

- La tira no llega a fechas lejanas → "Otra fecha".
