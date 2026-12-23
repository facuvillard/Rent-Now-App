import { ApiError, createBooking, errorMessage } from 'api';
import type { BookingDraft } from 'components/Complejos/ComplejoDetail/Tabs/Espacios/ReserveEspacio';
import { sportImage } from 'constants/sports';
import { address, duration, longDate, money, time } from 'utils/format';
import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Chip from '@mui/material/Chip';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PhoneIcon from '@mui/icons-material/Phone';
import EventIcon from '@mui/icons-material/Event';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PaymentsIcon from '@mui/icons-material/Payments';
import Swal from 'sweetalert2';
import * as Routes from 'constants/routes';

const ConfirmReserva = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const draft = location.state as BookingDraft | null;
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!draft) {
    return (
      <Container maxWidth="sm" sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          No se encontraron datos para confirmar la reserva.
        </Typography>
        <Button variant="contained" color="primary" onClick={() => navigate(Routes.COMPLEJOS)}>
          Volver a complejos
        </Button>
      </Container>
    );
  }

  const { complex, space, startTime, endTime, durationMinutes } = draft;

  const handleConfirm = async () => {
    setIsSubmitting(true);
    try {
      const booking = await createBooking(space.id, startTime, durationMinutes);
      await Swal.fire({
        title: '¡Reserva Solicitada!',
        text: `El complejo revisará y confirmará tu turno. Total: ${money(booking.amount)}.`,
        icon: 'success',
        confirmButtonText: 'Ver mis reservas',
        allowOutsideClick: false,
      });
      navigate(Routes.CONSULTAR_RESERVAS);
    } catch (e) {
      await Swal.fire({ title: 'No se pudo completar la reserva', text: errorMessage(e), icon: 'error', confirmButtonText: 'Entendido' });
      // Al volver al complejo la disponibilidad se consulta de nuevo.
      if (e instanceof ApiError && e.status === 409) navigate(`/complejos/${complex.id}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const pitchImage = space.photos[0] ?? sportImage(space.spaceType);

  return (
    <Container maxWidth="sm" sx={{ py: 5 }}>
      <Paper
        elevation={4}
        sx={{
          p: { xs: 3, sm: 4 },
          borderRadius: 4,
          boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
        }}
      >
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <ReceiptLongIcon sx={{ fontSize: 44, color: '#FCC931', mb: 1 }} />
          <Typography variant="h5" sx={{ fontWeight: 800, color: '#1E293B' }}>
            Confirmá tu Reserva
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Revisá los detalles de tu turno antes de confirmar
          </Typography>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Complejo & Espacio Card */}
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 3 }}>
          <Box
            component="img"
            src={pitchImage}
            alt={space.name}
            sx={{
              width: 90,
              height: 90,
              borderRadius: 3,
              objectFit: 'cover',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            }}
          />
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="caption" sx={{ color: '#FCC931', fontWeight: 700, textTransform: 'uppercase' }}>
              {complex.name}
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#1E293B' }}>
              {space.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {space.spaceType} • {space.floorType}
            </Typography>
          </Box>
        </Box>

        {/* Details list */}
        <Box sx={{ bgcolor: '#F8FAFC', borderRadius: 3, p: 2.5, mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
            <EventIcon sx={{ color: '#2563EB', fontSize: 22 }} />
            <Box>
              <Typography variant="caption" color="text.secondary" display="block">
                FECHA
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                {longDate(startTime)}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
            <AccessTimeIcon sx={{ color: '#E0AC16', fontSize: 22 }} />
            <Box>
              <Typography variant="caption" color="text.secondary" display="block">
                HORARIO Y DURACIÓN
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                {time(startTime)} a {time(endTime)} ({duration(durationMinutes)})
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
            <LocationOnIcon sx={{ color: '#EF4444', fontSize: 22 }} />
            <Box>
              <Typography variant="caption" color="text.secondary" display="block">
                DIRECCIÓN
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {address(complex)}
              </Typography>
            </Box>
          </Box>

          {complex.phone && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <PhoneIcon sx={{ color: '#10B981', fontSize: 22 }} />
              <Box>
                <Typography variant="caption" color="text.secondary" display="block">
                  TELÉFONO COMPLEJO
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {complex.phone}
                </Typography>
              </Box>
            </Box>
          )}

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <PaymentsIcon sx={{ color: '#64748B', fontSize: 22 }} />
            <Box>
              <Typography variant="caption" color="text.secondary" display="block">
                MÉTODO DE PAGO
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                Abonás en el complejo al llegar
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Total calculation */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, px: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#1E293B' }}>
            Total estimado:
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 900, color: '#E0AC16' }}>
            {money((space.price * durationMinutes) / 60)}
          </Typography>
        </Box>

        {/* Action Button */}
        <Button
          fullWidth
          variant="contained"
          color="primary"
          size="large"
          disabled={isSubmitting}
          onClick={handleConfirm}
          sx={{ py: 1.5, fontWeight: 800, fontSize: '1.05rem', borderRadius: 3 }}
        >
          {isSubmitting ? (
            <CircularProgress size={26} sx={{ color: '#1E293B' }} />
          ) : (
            'Confirmar Reserva'
          )}
        </Button>
      </Paper>
    </Container>
  );
};

export default ConfirmReserva;
