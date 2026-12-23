import { MAPS_KEY } from 'constants/maps';
import React from 'react';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';

const containerStyle = {
  width: '100%',
  height: '320px',
  borderRadius: '16px',
};

const Ubicacion = ({ latitude, longitude }: { latitude: number | null; longitude: number | null }) => {
  const { isLoaded, loadError } = useJsApiLoader({ id: 'google-map-script', googleMapsApiKey: MAPS_KEY });

  if (latitude == null || longitude == null) {
    return <Box sx={{ p: 2, color: 'text.secondary' }}>Este complejo no cargó su ubicación en el mapa.</Box>;
  }
  if (loadError || !MAPS_KEY) {
    return <Box sx={{ p: 2, color: 'text.secondary' }}>No se pudo cargar la ubicación en el mapa.</Box>;
  }

  if (!isLoaded) {
    return (
      <Box sx={{ ...containerStyle, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#F1F5F9' }}>
        <CircularProgress sx={{ color: '#FCC931' }} />
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', borderRadius: 4, overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
      <GoogleMap
        mapContainerStyle={containerStyle}
        zoom={15}
        center={{ lat: latitude, lng: longitude }}
        options={{
          fullscreenControl: false,
          streetViewControl: false,
          mapTypeControl: false,
        }}
      >
        <Marker position={{ lat: latitude, lng: longitude }} />
      </GoogleMap>
    </Box>
  );
};

export default Ubicacion;
