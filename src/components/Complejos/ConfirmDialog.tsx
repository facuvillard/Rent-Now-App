import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';
import { createBooking, errorMessage, type Booking, type Complex, type Slot, type Space } from 'api';
import { MIS_RESERVAS } from 'constants/routes';
import { longDate, money, time } from 'utils/format';

interface Props {
  complex: Complex;
  space: Space;
  slot: Slot;
  loggedIn: boolean;
  onLogin: () => void;
  onClose: () => void;
  /** La API rechazó el turno: hay que volver a pedir los horarios. */
  onTaken: () => void;
}

export default function ConfirmDialog({ complex, space, slot, loggedIn, onLogin, onClose, onTaken }: Props) {
  const [booking, setBooking] = useState<Booking>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  // El diálogo conserva su turno aunque la lista se vuelva a pedir.
  const [turn] = useState(slot);

  const confirm = async () => {
    setBusy(true);
    setError('');
    try {
      setBooking(await createBooking(space.id, turn.startTime));
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  };
  // Tras un rechazo, al cerrar se actualizan los horarios.
  const close = () => {
    if (error || booking) onTaken();
    onClose();
  };

  return (
    <Dialog open onClose={close} fullWidth maxWidth="xs">
      <DialogTitle>{booking ? '¡Turno reservado!' : 'Confirmar reserva'}</DialogTitle>
      <DialogContent>
        <Typography variant="h3" component="p">{complex.name}</Typography>
        <Typography>{space.name}</Typography>
        <Typography sx={{ mt: 1.5, '&::first-letter': { textTransform: 'uppercase' } }}>
          {longDate(turn.startTime)}, de {time(turn.startTime)} a {time(turn.endTime)}
        </Typography>
        <Typography variant="h1" component="p" sx={{ mt: 1.5 }}>{money(booking ? booking.amount : (space.price * space.turnMinutes) / 60)}</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>Se paga en el complejo</Typography>
        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button onClick={close}>{booking || error ? 'Cerrar' : 'Volver'}</Button>
        {booking ? (
          <Button component={Link} to={MIS_RESERVAS} variant="contained">Ver mis reservas</Button>
        ) : !loggedIn ? (
          <Button variant="contained" onClick={onLogin}>Ingresar para reservar</Button>
        ) : (
          !error && <Button variant="contained" disabled={busy} onClick={confirm}>Confirmar</Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
