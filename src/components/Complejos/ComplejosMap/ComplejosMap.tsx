import { errorMessage, getNearbyComplexes, type Complex } from 'api';
import { MAPS_KEY } from 'constants/maps';
import React, { useState, useEffect } from "react";
import ComplejoInfoWindow from "./ComplejoInfoWindow/ComplejoInfoWindow";
import { GoogleMap, useJsApiLoader, Marker } from "@react-google-maps/api";
import Backdrop from "@mui/material/Backdrop";
import CircularProgress from "@mui/material/CircularProgress";
import Box from "@mui/material/Box";
import Alert from "@mui/material/Alert";
import Image from "assets/Landing/marker.png";
import User from "assets/Landing/placeholder.png";

const containerStyle = {
  width: "100%",
  height: "72vh",
  borderRadius: "16px",
  boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
};

const ComplejosMap = ({ center }: { center: { lat: number; lng: number } }) => {
  const [mapRef, setMapRef] = useState<google.maps.Map | null>(null);
  const [mapCenter, setMapCenter] = useState(center);
  const [complexes, setComplexes] = useState<Complex[]>([]);
  const [selected, setSelected] = useState<Complex | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const { isLoaded, loadError } = useJsApiLoader({ id: "google-map-script", googleMapsApiKey: MAPS_KEY });

  useEffect(() => setMapCenter(center), [center]);

  useEffect(() => {
    setIsLoading(true);
    setError('');
    getNearbyComplexes(mapCenter.lat, mapCenter.lng)
      .then(setComplexes)
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setIsLoading(false));
  }, [mapCenter]);

  const handleDragEnd = () => {
    const next = mapRef?.getCenter();
    if (next) setMapCenter({ lat: next.lat(), lng: next.lng() });
  };

  if (loadError || !MAPS_KEY) {
    return (
      <Alert severity="warning" sx={{ borderRadius: 3, my: 2 }}>
        No se pudo cargar Google Maps. Podés utilizar la pestaña "Vista Listado" para ver todos los complejos.
      </Alert>
    );
  }

  if (!isLoaded) {
    return (
      <Box
        sx={{
          ...containerStyle,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "#F1F5F9",
          gap: 2,
        }}
      >
        <CircularProgress sx={{ color: "#FCC931" }} />
        <Box sx={{ color: "#64748B", fontWeight: 600 }}>Cargando mapa interactivo...</Box>
      </Box>
    );
  }

  return (
    <Box sx={{ position: "relative", width: "100%", overflow: "hidden", borderRadius: 4 }}>
      {error && <Alert severity="error">{error}</Alert>}
      {!error && !isLoading && complexes.length === 0 && <Alert severity="info">No hay complejos cerca de esta zona. Mové el mapa o usá el listado.</Alert>}
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={mapCenter}
        zoom={14}
        onLoad={(map) => setMapRef(map)}
        onDragEnd={handleDragEnd}
        options={{
          fullscreenControl: false,
          streetViewControl: false,
          mapTypeControl: false,
        }}
      >
        {/* User Location Marker */}
        {(
          <Marker
            position={{ lat: center.lat, lng: center.lng }}
            icon={User}
            title="Tu ubicación actual"
          />
        )}

        {/* Complejos Markers */}
        {complexes.map((complex) =>
          complex.latitude == null || complex.longitude == null ? null : (
            <Marker
              key={complex.id}
              position={{ lat: complex.latitude, lng: complex.longitude }}
              onClick={() => setSelected(complex)}
              icon={Image}
              title={complex.name}
            />
          ),
        )}

        {selected && <ComplejoInfoWindow complex={selected} onClose={() => setSelected(null)} />}
      </GoogleMap>

      <Backdrop
        open={isLoading}
        sx={{
          position: "absolute",
          zIndex: 10,
          borderRadius: 4,
          backgroundColor: "rgba(255,255,255,0.4)",
        }}
      >
        <CircularProgress sx={{ color: "#FCC931" }} />
      </Backdrop>
    </Box>
  );
};

export default ComplejosMap;
