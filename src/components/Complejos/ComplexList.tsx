import { lazy, Suspense, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Alert, Box, Card, CardActionArea, Chip, MenuItem, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { getComplexes, type Complex } from 'api';
import { complejo } from 'constants/routes';
import { sportImage, sportName } from 'constants/sports';
import Loading from 'components/utils/Loading';
import { useLoad } from 'components/utils/useLoad';
import { address } from 'utils/format';

// El código del mapa se baja recién cuando se pide.
const ComplexMap = lazy(() => import('./ComplexMap'));

const unique = (values: (string | null)[]) => [...new Set(values.filter((v): v is string => !!v))].sort();

function ComplexCard({ complex: c }: { complex: Complex }) {
  const photo = c.photos[0];
  return (
    <Card>
      <CardActionArea component={Link} to={complejo(c.id)} sx={{ display: 'flex', alignItems: 'stretch', height: '100%' }}>
        <Box
          component="img"
          src={photo || sportImage(c.spaceTypes[0])}
          alt=""
          sx={{ width: 104, minHeight: 104, flexShrink: 0, objectFit: 'cover' }}
        />
        <Box sx={{ p: 2, minWidth: 0, flexGrow: 1 }}>
          <Typography variant="h3" component="h2">{c.name}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>{address(c)}</Typography>
          <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 600 }}>{c.spaceTypes.map(sportName).join(' · ')}</Typography>
        </Box>
      </CardActionArea>
    </Card>
  );
}

export default function ComplexList() {
  const { data, error } = useLoad(getComplexes, []);
  const [city, setCity] = useState('');
  const [sport, setSport] = useState('');
  // La vista va en la URL: al volver de un complejo se sigue en el mapa.
  const [params, setParams] = useSearchParams();
  const map = params.get('vista') === 'mapa';

  if (error || !data) return <Loading error={error} />;

  const cities = unique(data.map((c) => c.city));
  const sports = unique(data.flatMap((c) => c.spaceTypes));
  const shown = data.filter((c) => (!city || c.city === city) && (!sport || c.spaceTypes.includes(sport)));

  return (
    <>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1.5, mb: 2 }}>
        <Typography variant="h1">Reservá tu cancha</Typography>
        <ToggleButtonGroup
          exclusive
          value={map ? 'mapa' : 'lista'}
          onChange={(_, view) => view && setParams(view === 'mapa' ? { vista: view } : {}, { replace: true })}
          aria-label="Vista"
          sx={{ bgcolor: 'background.paper' }}
        >
          <ToggleButton value="lista">Lista</ToggleButton>
          <ToggleButton value="mapa">Mapa</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {sports.length > 1 && (
        <Box role="group" aria-label="Deporte" sx={{ display: 'flex', gap: 1, overflowX: 'auto', mx: { xs: -2, sm: 0 }, px: { xs: 2, sm: 0 }, mb: 2, scrollbarWidth: 'none' }}>
          {['', ...sports].map((type) => (
            <Chip
              key={type}
              label={type ? sportName(type) : 'Todos'}
              aria-pressed={sport === type}
              onClick={() => setSport(type)}
              color={sport === type ? 'secondary' : 'default'}
              variant={sport === type ? 'filled' : 'outlined'}
              sx={{ height: 44, px: 0.5, borderRadius: 22, fontSize: '1rem', flexShrink: 0, ...(sport !== type && { bgcolor: 'background.paper' }) }}
            />
          ))}
        </Box>
      )}
      {cities.length > 1 && (
        <TextField select fullWidth size="small" label="Ciudad" value={city} onChange={(e) => setCity(e.target.value)} sx={{ mb: 2, maxWidth: { sm: 280 }, '& .MuiInputBase-root': { bgcolor: 'background.paper', minHeight: 44 } }}>
          <MenuItem value="">Todas</MenuItem>
          {cities.map((o) => <MenuItem key={o} value={o}>{o}</MenuItem>)}
        </TextField>
      )}

      {!shown.length && <Alert severity="info">No hay complejos para esa búsqueda.</Alert>}
      {map ? (
        <Suspense fallback={<Loading />}>
          <ComplexMap complexes={shown} />
        </Suspense>
      ) : (
        <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
          {shown.map((c) => <ComplexCard key={c.id} complex={c} />)}
        </Box>
      )}
    </>
  );
}
