import { useState } from 'react';
import { Alert, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Paper, Stack, Typography } from '@mui/material';
import { cancelBooking, errorMessage, getMyBookings, type Booking } from 'api';
import { useLoad } from 'components/utils/useLoad';
import { longDate, money, time } from 'utils/format';

export default function MyBookings() {
  const { data, error, reload } = useLoad(getMyBookings, []);
  const [doomed, setDoomed] = useState<Booking>();
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!data) return <CircularProgress />;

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

  const section = (title: string, list: Booking[], empty: string, cancellable: boolean) => (
    <section aria-label={title}>
      <Typography variant="h6" mt={2} mb={1}>{title}</Typography>
      {!list.length && <Typography color="text.secondary">{empty}</Typography>}
      {list.map((b) => (
        <Paper key={b.id} sx={{ p: 2, mb: 1.5 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={1}>
            <div>
              <Typography fontWeight={700}>{b.complexName} · {b.spaceName}</Typography>
              <Typography variant="body2">{longDate(b.startTime)}, de {time(b.startTime)} a {time(b.endTime)} · {money(b.amount)}</Typography>
            </div>
            <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
              <Chip size="small" color={b.status === 'CANCELADA' ? 'error' : 'success'} label={b.status === 'CANCELADA' ? 'Cancelada' : 'Confirmada'} />
              {cancellable && b.status === 'CONFIRMADA' && b.cancellableUntil && new Date(b.cancellableUntil).getTime() > now && (
                <Button color="error" onClick={() => setDoomed(b)}>Cancelar</Button>
              )}
            </Stack>
          </Stack>
        </Paper>
      ))}
    </section>
  );

  return (
    <>
      <Typography component="h1" variant="h5" fontWeight={800}>Mis reservas</Typography>
      {failure && <Alert severity="error" sx={{ mt: 2 }}>{failure}</Alert>}
      {section('Próximas', upcoming, 'No tenés turnos próximos.', true)}
      {section('Pasadas', past, 'Todavía no hay turnos pasados.', false)}
      <Dialog open={!!doomed} onClose={() => setDoomed(undefined)}>
        <DialogTitle>¿Cancelar el turno?</DialogTitle>
        <DialogContent>{doomed && `${doomed.complexName}, ${longDate(doomed.startTime)} a las ${time(doomed.startTime)}`}</DialogContent>
        <DialogActions>
          <Button color="inherit" onClick={() => setDoomed(undefined)}>No</Button>
          <Button color="error" disabled={busy} onClick={cancel}>Sí, cancelar</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
