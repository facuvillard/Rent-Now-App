## Context

`ComplexList.tsx` filters in the browser; `utils/format.ts` builds the Google Maps link.

## Goals / Non-Goals

**Goals:** see the filtered complexes on a map and open one.
**Non-Goals:** user geolocation, distance sorting, routes.

## Decisions

- "Lista / Mapa" switch on `/`; the list stays the default and the map code loads only when opened.
- The map respects the city and sport filters and fits its view to the pins; each pin opens a card linking to the complex.
- The link uses the coordinates when present, otherwise an OpenStreetMap address search.
- Tiles as in the panel: public OpenStreetMap, attribution, `VITE_MAP_TILES_URL`.

## Risks / Trade-offs

- OpenStreetMap may not find some Argentine addresses → owners can place a pin.
- The public tile server is only for light use → the variable allows another provider.
