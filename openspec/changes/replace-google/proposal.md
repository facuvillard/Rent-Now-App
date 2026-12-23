## Why

Players want to see where complexes are, using open-source tools and no Google services.

## What Changes

- The complex list can be viewed as a map (Leaflet and OpenStreetMap).
- "Ver en el mapa" opens OpenStreetMap.
- The font is served by the app; Google Fonts links are removed.

## Capabilities

### New Capabilities

- `complex-map`: seeing complexes on a map without Google.

### Modified Capabilities

None.

## Impact

New dependencies: `leaflet`, `react-leaflet`, `@fontsource/inter`. Needs the `replace-google` change of `rent-now-api`.
