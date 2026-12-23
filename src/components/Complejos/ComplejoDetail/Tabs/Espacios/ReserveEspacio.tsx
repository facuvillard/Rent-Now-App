import { errorMessage, getSlots, type Complex, type Slot, type Space } from 'api';
import { sportImage } from 'constants/sports';
import { duration, money, time } from 'utils/format';
import React, { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Alert from '@mui/material/Alert';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import Avatar from '@mui/material/Avatar';
import SportsFootballIcon from '@mui/icons-material/SportsFootball';
import QueryBuilderIcon from '@mui/icons-material/QueryBuilder';
import PeopleIcon from '@mui/icons-material/People';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useNavigate } from 'react-router-dom';
import moment from 'moment';

import DialogCustom from 'components/utils/DialogCustom/DialogCustom';

export interface BookingDraft {
  complex: Complex;
  space: Space;
  startTime: string;
  endTime: string;
  durationMinutes: number;
}

function EspacioCard({ draft }: { draft: BookingDraft }) {
  const navigate = useNavigate();
  const { space, complex } = draft;

  const handleReservar = () => navigate(`/complejos/${complex.id}/reservas/confirmar`, { state: draft });
  const imageSrc = space.photos[0] ?? sportImage(space.spaceType);

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 4,
        boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
        border: '1px solid rgba(226,232,240,0.8)',
        transition: 'all 0.25s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 12px 30px rgba(0,0,0,0.1)',
        },
      }}
    >
      <CardHeader
        title={space.name}
        titleTypographyProps={{ variant: 'h6', fontWeight: 800, align: 'center' }}
        sx={{ bgcolor: '#F8FAFC', py: 1.5 }}
      />
      <CardMedia component="img" height="170" image={imageSrc} alt={space.name} />
      <CardContent sx={{ flexGrow: 1, p: 2.5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-around', mb: 2 }}>
          <Chip
            icon={<AttachMoneyIcon />}
            label={`${money(space.price)} / hora`}
            sx={{ bgcolor: 'rgba(252,201,49,0.2)', fontWeight: 700, color: '#B45309' }}
          />
          <Chip
            icon={<PeopleIcon />}
            label={`${space.capacity ?? "-"} pers.`}
            sx={{ bgcolor: 'rgba(59,130,246,0.1)', fontWeight: 700, color: '#2563EB' }}
          />
        </Box>

        <Typography variant="body2" sx={{ mb: 0.5 }}>
          <b>Deporte:</b> {space.spaceType}
        </Typography>
        <Typography variant="body2" sx={{ mb: 0.5 }}>
          <b>Piso:</b> {space.floorType}
        </Typography>
        <Typography variant="body2">
          <b>Infraestructura:</b> {space.infrastructure}
        </Typography>
      </CardContent>

      <CardActions sx={{ p: 2, pt: 0 }}>
        <Button
          fullWidth
          variant="contained"
          color="primary"
          onClick={handleReservar}
          sx={{ fontWeight: 800, py: 1.2, borderRadius: 2.5 }}
        >
          Confirmar Reserva
        </Button>
      </CardActions>
    </Card>
  );
}

function SelectTipoEspacioModal({ open, tipos, onClose, selectedTipo }: { open: boolean; tipos: string[]; selectedTipo: string; onClose: (tipo?: string) => void }) {
  return (
    <DialogCustom title="Seleccionar Deporte" open={open} onClose={() => onClose()}>
      <List sx={{ pt: 0 }}>
        {tipos.map((tipo) => {
          const imgUrl = sportImage(tipo);
          return (
            <ListItemButton
              key={tipo}
              selected={selectedTipo === tipo}
              onClick={() => onClose(tipo)}
              sx={{ borderRadius: 2, mb: 1 }}
            >
              {imgUrl && (
                <ListItemAvatar>
                  <Avatar src={imgUrl} />
                </ListItemAvatar>
              )}
              <ListItemText primary={tipo} primaryTypographyProps={{ fontWeight: 600 }} />
            </ListItemButton>
          );
        })}
      </List>
    </DialogCustom>
  );
}

function SelectDuracionModal({ open, onClose, selected }: { open: boolean; selected: number; onClose: (minutes?: number) => void }) {
  return (
    <DialogCustom title="Duración del Turno" open={open} onClose={() => onClose()}>
      <List sx={{ pt: 0 }}>
        {[60, 90, 120].map((dur) => (
          <ListItemButton
            key={dur}
            selected={selected === dur}
            onClick={() => onClose(dur)}
            sx={{ borderRadius: 2, mb: 1 }}
          >
            <ListItemText primary={duration(dur)} primaryTypographyProps={{ fontWeight: 600 }} />
          </ListItemButton>
        ))}
      </List>
    </DialogCustom>
  );
}

const ReserveEspacio = ({ complex, spaces }: { complex: Complex; spaces: Space[] }) => {
  const types = complex.spaceTypes;
  const [type, setType] = useState(types[0] ?? '');
  const [openType, setOpenType] = useState(false);
  const [minutes, setMinutes] = useState(60);
  const [openDuration, setOpenDuration] = useState(false);
  const [date, setDate] = useState(moment().format('YYYY-MM-DD'));
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selected, setSelected] = useState<Slot | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!type || !date) return;
    let current = true;
    setIsLoading(true);
    setSelected(null);
    setError('');
    getSlots(complex.id, date, minutes, type)
      .then((list) => current && setSlots(list))
      .catch((e) => {
        if (!current) return;
        setSlots([]);
        setError(errorMessage(e));
      })
      .finally(() => current && setIsLoading(false));
    return () => {
      current = false;
    };
  }, [complex.id, type, minutes, date]);

  const available = selected ? spaces.filter((s) => selected.availableSpaceIds.includes(s.id)) : [];

  if (types.length === 0) return <Alert severity="info">Este complejo todavía no tiene espacios para reservar.</Alert>;

  return (
    <Box>
      {/* Selection Filter Bar */}
      <Card
        sx={{
          p: 3,
          mb: 4,
          borderRadius: 4,
          boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
          border: '1px solid rgba(226,232,240,0.8)',
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 800, mb: 2.5, color: '#1E293B' }}>
          Configurá tu Reserva
        </Typography>

        <Grid container spacing={2}>
          {/* Tipo de cancha */}
          <Grid item xs={12} sm={4}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<SportsFootballIcon />}
              onClick={() => setOpenType(true)}
              sx={{
                py: 1.8,
                borderRadius: 2.5,
                borderColor: 'rgba(0,0,0,0.15)',
                color: '#1E293B',
                fontWeight: 700,
                justifyContent: 'flex-start',
                px: 2,
              }}
            >
              Deporte: <Box component="span" sx={{ color: '#B45309', ml: 1 }}>{type || 'Elegir'}</Box>
            </Button>
          </Grid>

          {/* Fecha */}
          <Grid item xs={12} sm={4}>
            <TextField
              type="date"
              fullWidth
              label="Fecha del Turno"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              inputProps={{ min: moment().format('YYYY-MM-DD') }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
            />
          </Grid>

          {/* Duración */}
          <Grid item xs={12} sm={4}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<QueryBuilderIcon />}
              onClick={() => setOpenDuration(true)}
              sx={{
                py: 1.8,
                borderRadius: 2.5,
                borderColor: 'rgba(0,0,0,0.15)',
                color: '#1E293B',
                fontWeight: 700,
                justifyContent: 'flex-start',
                px: 2,
              }}
            >
              Duración: <Box component="span" sx={{ color: '#2563EB', ml: 1 }}>{duration(minutes)}</Box>
            </Button>
          </Grid>
        </Grid>
      </Card>

      {/* Horarios Carousel / Grid */}
      {isLoading ? (
        <Box sx={{ py: 6, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <CircularProgress sx={{ color: '#FCC931' }} />
          <Typography variant="body2" color="text.secondary">
            Consultando disponibilidad de turnos...
          </Typography>
        </Box>
      ) : error ? (
        <Alert severity="error">{error}</Alert>
      ) : slots.length === 0 ? (
        <Alert severity="info">No hay turnos para esa fecha y duración.</Alert>
      ) : (
        <Box sx={{ mb: 4 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 2, color: '#1E293B' }}>
            Horarios Disponibles para el {moment(date).format('dddd D [de] MMMM')}:
          </Typography>

          <Box
            sx={{
              display: 'flex',
              gap: 1.5,
              overflowX: 'auto',
              py: 1,
              px: 0.5,
              '&::-webkit-scrollbar': { height: 6 },
              '&::-webkit-scrollbar-thumb': { backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: 3 },
            }}
          >
            {slots.map((slot) => {
              const isAvailable = slot.availableSpaceIds.length > 0;
              const isSelected =
                selected?.startTime === slot.startTime;

              return (
                <Chip
                  key={slot.startTime}
                  label={`${time(slot.startTime)} - ${time(slot.endTime)}`}
                  icon={isSelected ? <CheckCircleIcon /> : undefined}
                  onClick={() => isAvailable && setSelected(slot)}
                  disabled={!isAvailable}
                  sx={{
                    px: 1.5,
                    py: 2.5,
                    fontSize: '0.95rem',
                    fontWeight: 700,
                    borderRadius: 3,
                    cursor: isAvailable ? 'pointer' : 'not-allowed',
                    bgcolor: isSelected
                      ? '#FCC931'
                      : isAvailable
                      ? 'rgba(16,185,129,0.12)'
                      : 'rgba(148,163,184,0.18)',
                    color: isSelected
                      ? '#1E293B'
                      : isAvailable
                      ? '#059669'
                      : '#94A3B8',
                    border: isSelected ? '2px solid #E0AC16' : '1px solid transparent',
                    '&:hover': isAvailable
                      ? {
                          bgcolor: isSelected ? '#FDE06D' : 'rgba(16,185,129,0.22)',
                        }
                      : {},
                  }}
                />
              );
            })}
          </Box>
        </Box>
      )}

      {/* Available Pitches */}
      {selected ? (
        <Box sx={{ mt: 4 }}>
          <Typography variant="h5" sx={{ fontWeight: 800, mb: 3, color: '#1E293B' }}>
            Canchas Disponibles ({time(selected.startTime)} a {time(selected.endTime)}):
          </Typography>

          <Grid container spacing={3}>
            {available.map((space) => (
              <Grid item xs={12} sm={6} md={4} key={space.id}>
                <EspacioCard draft={{ complex, space, startTime: selected.startTime, endTime: selected.endTime, durationMinutes: minutes }} />
              </Grid>
            ))}
          </Grid>
        </Box>
      ) : (
        !isLoading && slots.some((s) => s.availableSpaceIds.length > 0) && (
          <Alert severity="info" sx={{ borderRadius: 3, mt: 3 }}>
            Seleccioná un horario disponible de la barra superior para ver las canchas que podés reservar.
          </Alert>
        )
      )}

      {/* Modals */}
      <SelectTipoEspacioModal
        open={openType}
        tipos={types}
        selectedTipo={type}
        onClose={(value) => {
          setOpenType(false);
          if (value) setType(value);
        }}
      />

      <SelectDuracionModal
        open={openDuration}
        selected={minutes}
        onClose={(value) => {
          setOpenDuration(false);
          if (value) setMinutes(value);
        }}
      />
    </Box>
  );
};

export default ReserveEspacio;
