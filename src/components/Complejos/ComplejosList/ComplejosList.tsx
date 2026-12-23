import { useEffect, useState, type FormEvent } from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import { errorMessage, getComplexes, type Complex } from 'api';
import { useAuth } from 'auth/AuthProvider';
import LocationFields from 'components/utils/LocationFields';
import { FALLBACK_PHOTO, SPORTS } from 'constants/sports';
import { address } from 'utils/format';

type Place = { province: string; city: string };
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import StarIcon from '@mui/icons-material/Star';
import NewReleasesIcon from '@mui/icons-material/NewReleases';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import SportsSoccerIcon from '@mui/icons-material/SportsSoccer';
import FilterListIcon from '@mui/icons-material/FilterList';
import { useNavigate } from 'react-router-dom';
import DialogCustom from 'components/utils/DialogCustom/DialogCustom';

function SelectTipoEspacio({ open, onClose, selectedTipo }: { open: boolean; onClose: (tipo?: string) => void; selectedTipo: string }) {
  return (
    <DialogCustom title="Filtrar por Deporte o Espacio" open={open} onClose={() => onClose()}>
      <List sx={{ pt: 0 }}>
        <ListItemButton
          selected={selectedTipo === 'Todos'}
          onClick={() => onClose('Todos')}
          sx={{ borderRadius: 2, mb: 0.5 }}
        >
          <ListItemText primary="Todos los deportes" primaryTypographyProps={{ fontWeight: 600 }} />
        </ListItemButton>
        {SPORTS.map((tipo) => (
          <ListItemButton
            key={tipo}
            selected={selectedTipo === tipo}
            onClick={() => onClose(tipo)}
            sx={{ borderRadius: 2, mb: 0.5 }}
          >
            <ListItemText primary={tipo} />
          </ListItemButton>
        ))}
      </List>
    </DialogCustom>
  );
}

function SelectCiudad({ open, onClose, province, city }: { open: boolean; onClose: (value?: Place) => void; province: string; city: string }) {
  const [value, setValue] = useState<Place>({ province, city });

  useEffect(() => setValue({ province, city }), [open, province, city]);

  return (
    <DialogCustom title="Seleccionar Ubicación" open={open} onClose={() => onClose()}>
      <Box component="form" onSubmit={(e: FormEvent) => { e.preventDefault(); onClose(value); }} sx={{ pt: 1 }}>
        <LocationFields province={value.province} city={value.city} onChange={(p, c) => setValue({ province: p, city: c })} />
        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <Button onClick={() => onClose()}>Cancelar</Button>
          <Button type="submit" variant="contained" color="primary" sx={{ fontWeight: 700 }}>
            Aplicar Filtro
          </Button>
        </Box>
      </Box>
    </DialogCustom>
  );
}

export default function ComplejosList() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [complexes, setComplexes] = useState<Complex[]>([]);
  const [selectedType, setSelectedType] = useState('Todos');
  const [openType, setOpenType] = useState(false);
  const [place, setPlace] = useState<Place>({ province: user?.province || 'Córdoba', city: user?.city || 'Córdoba' });
  const [openPlace, setOpenPlace] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let current = true;
    setIsLoading(true);
    setError('');
    getComplexes({ ...place, spaceType: selectedType === 'Todos' ? undefined : selectedType })
      .then((list) => current && setComplexes(list))
      .catch((e) => current && setError(errorMessage(e)))
      .finally(() => current && setIsLoading(false));
    return () => {
      current = false;
    };
  }, [place, selectedType]);

  return (
    <Box>
      {/* Filter Bar */}
      <Box
        sx={{
          p: 2.5,
          bgcolor: '#FFFFFF',
          borderRadius: 3,
          boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
          border: '1px solid rgba(226,232,240,0.8)',
          mb: 4,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <Button
            variant="outlined"
            startIcon={<SportsSoccerIcon />}
            onClick={() => setOpenType(true)}
            sx={{
              borderRadius: 2.5,
              borderColor: 'rgba(0,0,0,0.15)',
              color: '#1E293B',
              fontWeight: 600,
            }}
          >
            Deporte: <b>{selectedType}</b>
          </Button>

          <Button
            variant="outlined"
            startIcon={<LocationOnIcon />}
            onClick={() => setOpenPlace(true)}
            sx={{
              borderRadius: 2.5,
              borderColor: 'rgba(0,0,0,0.15)',
              color: '#1E293B',
              fontWeight: 600,
            }}
          >
            Ciudad: <b>{place.city}</b> ({place.province})
          </Button>
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
          {complexes.length} {complexes.length === 1 ? 'complejo encontrado' : 'complejos encontrados'}
        </Typography>
      </Box>

      {/* List / Cards */}
      {error ? (
        <Alert severity="error">{error}</Alert>
      ) : isLoading ? (
        <Box sx={{ py: 6, textAlign: 'center' }}><CircularProgress /></Box>
      ) : complexes.length === 0 ? (
        <Alert severity="warning" sx={{ borderRadius: 3 }}>
          <AlertTitle sx={{ fontWeight: 700 }}>Sin resultados</AlertTitle>
          No encontramos complejos con el filtro de deporte seleccionado en {place.city},{' '}
          {place.province}. Probá cambiando la ubicación o seleccionando "Todos".
        </Alert>
      ) : (
        <Grid container spacing={3}>
          {complexes.map((complex) => {
            const coverPhoto = complex.photos[0] ?? FALLBACK_PHOTO;

            return (
              <Grid item xs={12} sm={6} md={4} key={complex.id}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 4,
                    overflow: 'hidden',
                    transition: 'all 0.25s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 12px 32px rgba(0,0,0,0.1)',
                    },
                  }}
                >
                  <CardActionArea
                    onClick={() => navigate(`/complejos/${complex.id}`)}
                    sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
                  >
                    <Box sx={{ position: 'relative' }}>
                      <CardMedia
                        component="img"
                        height="180"
                        image={coverPhoto}
                        alt={complex.name}
                      />
                      {complex.averageRating ? (
                        <Chip
                          icon={<StarIcon sx={{ fontSize: '15px !important', color: '#FCC931' }} />}
                          label={complex.averageRating.toFixed(1)}
                          size="small"
                          sx={{
                            position: 'absolute',
                            top: 12,
                            right: 12,
                            bgcolor: 'rgba(30,41,59,0.9)',
                            color: '#FFFFFF',
                            fontWeight: 700,
                            backdropFilter: 'blur(4px)',
                          }}
                        />
                      ) : (
                        <Chip
                          icon={<NewReleasesIcon sx={{ fontSize: '15px !important', color: '#FFFFFF' }} />}
                          label="Nuevo"
                          size="small"
                          sx={{
                            position: 'absolute',
                            top: 12,
                            right: 12,
                            bgcolor: '#10B981',
                            color: '#FFFFFF',
                            fontWeight: 700,
                          }}
                        />
                      )}
                    </Box>

                    <CardContent sx={{ flexGrow: 1, p: 2.5 }}>
                      <Typography variant="h6" component="h3" sx={{ fontWeight: 800, mb: 1, color: '#1E293B' }}>
                        {complex.name}
                      </Typography>

                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 2 }}
                      >
                        <LocationOnIcon sx={{ fontSize: 18, color: '#94A3B8' }} />
                        {address(complex)}
                      </Typography>

                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8 }}>
                        {complex.spaceTypes.map((tipo) => (
                          <Chip
                            key={tipo}
                            label={tipo}
                            size="small"
                            sx={{
                              bgcolor: 'rgba(252,201,49,0.15)',
                              color: '#B45309',
                              fontWeight: 600,
                              borderRadius: 2,
                            }}
                          />
                        ))}
                      </Box>
                    </CardContent>
                  </CardActionArea>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      <SelectTipoEspacio
        open={openType}
        selectedTipo={selectedType}
        onClose={(tipo) => {
          setOpenType(false);
          if (tipo) setSelectedType(tipo);
        }}
      />

      <SelectCiudad
        open={openPlace}
        province={place.province}
        city={place.city}
        onClose={(value) => {
          setOpenPlace(false);
          if (value) setPlace(value);
        }}
      />
    </Box>
  );
};

