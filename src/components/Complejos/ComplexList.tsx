import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Box, Card, CardActionArea, CardContent, CardMedia, Chip, CircularProgress, Grid, MenuItem, TextField, Typography } from '@mui/material';
import { getComplexes } from 'api';
import { complejo } from 'constants/routes';
import { sportImage } from 'constants/sports';
import { useLoad } from 'components/utils/useLoad';
import { address } from 'utils/format';

const unique = (values: (string | null)[]) => [...new Set(values.filter((v): v is string => !!v))].sort();

export default function ComplexList() {
  const { data, error } = useLoad(getComplexes, []);
  const [city, setCity] = useState('');
  const [sport, setSport] = useState('');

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
      <Typography component="h1" variant="h5" fontWeight={800} mb={2}>Reservá tu cancha</Typography>
      <Grid container spacing={2}>
        {filter('Ciudad', city, setCity, unique(data.map((c) => c.city)))}
        {filter('Deporte', sport, setSport, unique(data.flatMap((c) => c.spaceTypes)))}
        {shown.map((c) => (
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
      {!shown.length && <Alert severity="info" sx={{ mt: 2 }}>No hay complejos para esa búsqueda.</Alert>}
    </>
  );
}
