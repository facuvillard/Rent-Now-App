import ComplejosList from './ComplejosList/ComplejosList';
import { DEFAULT_CENTER } from 'constants/maps';
import React, { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import MapIcon from '@mui/icons-material/Map';
import ViewListIcon from '@mui/icons-material/ViewList';
import ComplejosMap from './ComplejosMap/ComplejosMap';

export default function Complejos() {
  const [center, setCenter] = useState(DEFAULT_CENTER);
  const [tabIndex, setTabIndex] = useState(0);

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      (p) => setCenter({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => {}, // sin permiso se usa el centro por defecto
    );
  }, []);

  const handleTabChange = (_: unknown, newIndex: number) => setTabIndex(newIndex);

  return (
    <Box sx={{ width: '100%', bgcolor: '#F8FAFC' }}>
      {/* Top Tabs switcher */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: '#FFFFFF', px: { xs: 2, md: 4 } }}>
        <Container maxWidth="lg" disableGutters>
          <Tabs
            value={tabIndex}
            onChange={handleTabChange}
            textColor="primary"
            indicatorColor="primary"
            variant="fullWidth"
            sx={{
              '& .MuiTab-root': {
                fontWeight: 700,
                fontSize: '0.95rem',
                py: 2,
              },
            }}
          >
            <Tab icon={<MapIcon />} iconPosition="start" label="Vista Mapa" />
            <Tab icon={<ViewListIcon />} iconPosition="start" label="Vista Listado" />
          </Tabs>
        </Container>
      </Box>

      {/* Tab Panels */}
      <Container maxWidth="lg" sx={{ py: 3 }}>
        {tabIndex === 0 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Alert severity="info" sx={{ borderRadius: 3 }}>
              <AlertTitle sx={{ fontWeight: 700 }}>Explorá el mapa interactivo</AlertTitle>
              Te mostramos los complejos deportivos cercanos a tu ubicación. Podés mover el mapa o hacer clic en los marcadores para ver canchas y reservar.
            </Alert>
            <ComplejosMap center={center} />
          </Box>
        )}

        {tabIndex === 1 && (
          <Box>
            <ComplejosList />
          </Box>
        )}
      </Container>
    </Box>
  );
};

