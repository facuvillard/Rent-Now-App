import { lazy, Suspense, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Alert, Box, Card, CardActionArea, CardContent, CardMedia, Chip, CircularProgress, Grid, MenuItem, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { getComplexes } from 'api';
import { complejo } from 'constants/routes';
import { sportImage } from 'constants/sports';
import { useLoad } from 'components/utils/useLoad';
import { address } from 'utils/format';

// El código del mapa se baja recién cuando se pide.
const ComplexMap = lazy(() => import('./ComplexMap'));

const unique = (values: (string | null)[]) => [...new Set(values.filter((v): v is string => !!v))].sort();

export default function ComplexList() {
  const { data, error } = useLoad(getComplexes, []);
  const [city, setCity] = useState('');
  const [sport, setSport] = useState('');
  // La vista va en la URL: al volver de un complejo se sigue en el mapa.
  const [params, setParams] = useSearchParams();
  const map = params.get('vista') === 'mapa';

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!data) return <CircularProgress />;

  const shown = data.filter((c) => (!city || c.city === city) && (!sport || c.spaceTypes.includes(sport)));
  const filter = (label: string, value: string, set: (v: string) => void, options: string[]) => (
    <Grid item xs={6}>
      <TextField select fullWidth size="small" label={label} value={value} onChange={(e) => set(e.target.value)}>
        <MenuItem value="">Todos</MenuItem>
        {options.map((o) => (
          <MenuItem key={o} value={o}>{o}</MenuItem>
        ))}
      </TextField>
    </Grid>
  );

  return (
    <>
      <Box display="flex" flexWrap="wrap" justifyContent="space-between" alignItems="center" gap={1} mb={2}>
        <Typography component="h1" variant="h5" fontWeight={800}>Reservá tu cancha</Typography>
        <ToggleButtonGroup
          exclusive
          value={map ? 'mapa' : 'lista'}
          onChange={(_, view) => view && setParams(view === 'mapa' ? { vista: view } : {}, { replace: true })}
          aria-label="Vista"
          sx={{ '& button': { minHeight: 44, px: 2 } }}
        >
          <ToggleButton value="lista">Lista</ToggleButton>
          <ToggleButton value="mapa">Mapa</ToggleButton>
        </ToggleButtonGroup>
      </Box>
      <Grid container spacing={2}>
        {filter('Ciudad', city, setCity, unique(data.map((c) => c.city)))}
        {filter('Deporte', sport, setSport, unique(data.flatMap((c) => c.spaceTypes)))}
        {!map && shown.map((c) => (
          <Grid item xs={12} sm={6} key={c.id}>
            <Card>
              <CardActionArea component={Link} to={complejo(c.id)}>
                {c.photos[0] ? (
                  <CardMedia component="img" height="160" image={c.photos[0]} alt="" />
                ) : (
                  <CardMedia component="img" image={sportImage(c.spaceTypes[0])} alt="" sx={{ height: 160, objectFit: 'contain', bgcolor: 'secondary.main', p: 3 }} />
                )}
                <CardContent>
                  <Typography variant="h6">{c.name}</Typography>
                  <Typography variant="body2" color="text.secondary">{address(c)}</Typography>
                  <Box display="flex" flexWrap="wrap" gap={0.5} mt={1}>
                    {c.spaceTypes.map((type) => <Chip key={type} size="small" label={type} />)}
                  </Box>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>
      {map && (
        <Box mt={2}>
          <Suspense fallback={<CircularProgress />}>
            <ComplexMap complexes={shown} />
          </Suspense>
        </Box>
      )}
      {!shown.length && <Alert severity="info" sx={{ mt: 2 }}>No hay complejos para esa búsqueda.</Alert>}
    </>
  );
}
