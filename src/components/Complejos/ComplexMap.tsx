import { Link } from 'react-router-dom';
import { Box, Link as MuiLink, Typography } from '@mui/material';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconRetina from 'leaflet/dist/images/marker-icon-2x.png';
import shadow from 'leaflet/dist/images/marker-shadow.png';
import 'leaflet/dist/leaflet.css';
import type { Complex } from 'api';
import { complejo } from 'constants/routes';
import { address } from 'utils/format';

const CORDOBA: [number, number] = [-31.4167, -64.1833];
// El servidor público de OpenStreetMap es solo para poco tráfico.
const TILES = import.meta.env.VITE_MAP_TILES_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const PIN = L.icon({ iconUrl: icon, iconRetinaUrl: iconRetina, shadowUrl: shadow, iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [0, -36] });

export default function ComplexMap({ complexes }: { complexes: Complex[] }) {
  const located = complexes.flatMap((c) =>
    c.latitude != null && c.longitude != null ? [{ ...c, position: [c.latitude, c.longitude] as [number, number] }] : [],
  );
  const missing = complexes.length - located.length;
  const view = located.length
    ? { bounds: L.latLngBounds(located.map((c) => c.position)), boundsOptions: { padding: [40, 40] as [number, number], maxZoom: 15 } }
    : { center: CORDOBA, zoom: 12 };

  return (
    <>
      <Box sx={{ height: '65vh', minHeight: 320, borderRadius: 1, overflow: 'hidden', isolation: 'isolate', '& .leaflet-container': { height: '100%' } }}>
        {/* La vista inicial no se recalcula sola: al cambiar los filtros se rearma el mapa. */}
        <MapContainer key={located.map((c) => c.id).join()} {...view}>
          <TileLayer url={TILES} attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
          {located.map((c) => (
            <Marker key={c.id} position={c.position} icon={PIN} title={c.name} alt={c.name}>
              <Popup maxWidth={220} autoPanPadding={[24, 24]}>
                <MuiLink component={Link} to={complejo(c.id)} sx={{
                  fontWeight: 700
                }}>{c.name}</MuiLink>
                <br />
                {address(c)}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </Box>
      {missing > 0 && (
        <Typography
          variant="body2"
          sx={{
            color: "text.secondary",
            mt: 1
          }}>
          {missing === 1 ? '1 complejo sin ubicación: está solo en la lista.' : `${missing} complejos sin ubicación: están solo en la lista.`}
        </Typography>
      )}
    </>
  );
}
