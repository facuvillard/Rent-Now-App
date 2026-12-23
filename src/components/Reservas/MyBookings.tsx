import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Box, Button, Card, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';
import { cancelBooking, errorMessage, getMyBookings, type Booking } from 'api';
import Loading from 'components/utils/Loading';
import { useLoad } from 'components/utils/useLoad';
import { HOME } from 'constants/routes';
import { longDate, money, time } from 'utils/format';

export default function MyBookings() {
  const { data, error, reload } = useLoad(getMyBookings, []);
  const [doomed, setDoomed] = useState<Booking>();
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);

  if (error || !data) return <Loading error={error} />;

  const now = Date.now();
  const byStart = [...data].sort((a, b) => a.startTime.localeCompare(b.startTime));
  const upcoming = byStart.filter((b) => new Date(b.endTime).getTime() >= now);
  const past = byStart.filter((b) => new Date(b.endTime).getTime() < now).reverse();

  const cancel = async () => {
    setBusy(true);
    setFailure('');
    try {
      await cancelBooking(doomed!.id);
      reload();
    } catch (e) {
      setFailure(errorMessage(e));
    } finally {
      setBusy(false);
      setDoomed(undefined);
    }
  };

  const section = (title: string, list: Booking[], cancellable: boolean) => (
    <Box component="section" aria-label={title} sx={{ mt: 3 }}>
      <Typography variant="h2" sx={{ mb: 1 }}>{title}</Typography>
      {list.map((b) => (
        <Card key={b.id} sx={{ p: 2, mb: 1.5 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
            <Typography variant="h3" component="p" sx={{ '&::first-letter': { textTransform: 'uppercase' } }}>
              {longDate(b.startTime)}, {time(b.startTime)} a {time(b.endTime)}
            </Typography>
            <Chip size="small" variant="outlined" color={b.status === 'CANCELADA' ? 'error' : 'success'} label={b.status === 'CANCELADA' ? 'Cancelada' : 'Confirmada'} />
          </Box>
          <Typography>{b.complexName} · {b.spaceName}</Typography>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography sx={{ color: 'text.secondary' }}>{money(b.amount)}</Typography>
            {cancellable && b.status === 'CONFIRMADA' && b.cancellableUntil && new Date(b.cancellableUntil).getTime() > now && (
              <Button color="error" onClick={() => setDoomed(b)} sx={{ mr: -1 }}>Cancelar</Button>
            )}
          </Box>
        </Card>
      ))}
    </Box>
  );

  return (
    <>
      <Typography variant="h1">Mis reservas</Typography>
      {failure && <Alert severity="error" sx={{ mt: 2 }}>{failure}</Alert>}
      {upcoming.length ? (
        section('Próximas', upcoming, true)
      ) : (
        <Box sx={{ my: 3 }}>
          <Typography sx={{ mb: 2 }}>No tenés turnos próximos.</Typography>
          <Button component={Link} to={HOME} variant="contained">Reservar una cancha</Button>
        </Box>
      )}
      {!!past.length && section('Pasadas', past, false)}
      <Dialog open={!!doomed} onClose={() => setDoomed(undefined)} fullWidth maxWidth="xs">
        <DialogTitle>¿Cancelar el turno?</DialogTitle>
        <DialogContent>{doomed && `${doomed.complexName}, ${longDate(doomed.startTime)} a las ${time(doomed.startTime)}`}</DialogContent>
        <DialogActions>
          <Button onClick={() => setDoomed(undefined)}>No, volver</Button>
          <Button variant="contained" color="error" disabled={busy} onClick={cancel}>Sí, cancelar</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
