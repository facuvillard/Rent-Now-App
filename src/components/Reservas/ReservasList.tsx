import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { cancelBooking, errorMessage, getMyBookings, type Booking } from 'api';
import { STATUS } from 'constants/status';
import { sportImage } from 'constants/sports';
import { dateTime, duration, money, shortDate, time } from 'utils/format';
import React, { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import EventIcon from '@mui/icons-material/Event';
import RateReviewIcon from '@mui/icons-material/RateReview';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import Swal from 'sweetalert2';
import moment from 'moment';

import DialogCustom from 'components/utils/DialogCustom/DialogCustom';
import * as Routes from 'constants/routes';

function ReservaDetailModal({ booking, onClose }: { booking: Booking | null; onClose: () => void }) {
  if (!booking) return null;
  const reason = booking.status === 'CANCELADA' ? booking.history.at(-1)?.reason : null;

  return (
    <DialogCustom title="Historial del Turno" open onClose={onClose}>
      <Box sx={{ py: 1 }}>
        <Stepper activeStep={booking.history.length - 1} orientation="vertical">
          {booking.history.map((item) => (
            <Step key={item.date} active>
              <StepLabel>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {STATUS[item.status].label}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {dateTime(item.date)}
                </Typography>
              </StepLabel>
            </Step>
          ))}
        </Stepper>
        {reason && (
          <Alert severity="error" sx={{ mt: 3, borderRadius: 2 }}>
            <b>Motivo de cancelación:</b> {reason}
          </Alert>
        )}
      </Box>
    </DialogCustom>
  );
}

const isCancelable = (b: Booking) =>
  (b.status === 'CREADA' || b.status === 'CONFIRMADA') && (!b.cancellableUntil || moment().isSameOrBefore(b.cancellableUntil));

const ReservasList = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [detail, setDetail] = useState<Booking | null>(null);

  const load = () =>
    getMyBookings()
      .then((list) => {
        setBookings(list);
        setError('');
      })
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setIsLoading(false));

  useEffect(() => {
    load();
  }, []);

  const handleCancel = async (booking: Booking) => {
    const answer = await Swal.fire({
      title: '¿Cancelar esta reserva?',
      text: `Complejo: ${booking.complexName} - Turno: ${dateTime(booking.startTime)}`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, cancelar turno',
      cancelButtonText: 'Volver',
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#64748B',
    });
    if (!answer.isConfirmed) return;
    try {
      await cancelBooking(booking.id, 'La reserva ha sido cancelada por el usuario.');
      Swal.fire({ title: 'Reserva cancelada', icon: 'success', confirmButtonText: 'Aceptar' });
    } catch (e) {
      Swal.fire('No se pudo cancelar la reserva', errorMessage(e), 'error');
    }
    await load();
  };

  return (
    <Container maxWidth="lg" sx={{ py: 5 }}>
      {/* Page Header */}
      <Box sx={{ mb: 4, textAlign: { xs: 'center', sm: 'left' } }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 800, color: '#1E293B', mb: 1 }}>
          Mis Reservas
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Consultá el estado de tus turnos, historial y calificaciones
        </Typography>
      </Box>

      {isLoading ? (
        <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
          <CircularProgress sx={{ color: '#FCC931' }} size={44} />
        </Box>
      ) : error ? (
        <Alert severity="error">{error}</Alert>
      ) : bookings.length === 0 ? (
        <Alert
          severity="info"
          sx={{ borderRadius: 3, p: 3, alignItems: 'center' }}
          action={
            <Button
              component={RouterLink}
              to={Routes.COMPLEJOS}
              variant="contained"
              color="primary"
              size="small"
              sx={{ fontWeight: 700 }}
            >
              Explorar Canchas
            </Button>
          }
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            ¡Aún no tenés reservas realizadas!
          </Typography>
          <Typography variant="body2">
            Explorá los complejos de tu ciudad y reservá tu primer turno hoy mismo.
          </Typography>
        </Alert>
      ) : (
        <Grid container spacing={3}>
          {bookings.map((booking) => {
            const status = STATUS[booking.status];
            const cancelable = isCancelable(booking);
            const valorable = booking.status === 'FINALIZADA' && !booking.reviewed;

            return (
              <Grid item xs={12} sm={6} md={4} key={booking.id}>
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
                      transform: 'translateY(-3px)',
                      boxShadow: '0 10px 28px rgba(0,0,0,0.1)',
                    },
                  }}
                >
                  <CardHeader
                    title={
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, textAlign: 'center' }}>
                        {shortDate(booking.startTime)} • {time(booking.startTime)} a {time(booking.endTime)}
                      </Typography>
                    }
                    sx={{ bgcolor: '#F8FAFC', py: 1.5 }}
                  />

                  <Box sx={{ position: 'relative' }}>
                    <CardMedia
                      component="img"
                      height="160"
                      image={sportImage(booking.spaceType)}
                      alt={booking.spaceName}
                    />
                    <Chip
                      label={status.label}
                      onClick={() => setDetail(booking)}
                      sx={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        bgcolor: status.color,
                        color: '#FFFFFF',
                        fontWeight: 800,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                        cursor: 'pointer',
                        '&:hover': { opacity: 0.9 },
                      }}
                    />
                  </Box>

                  <CardContent sx={{ flexGrow: 1, p: 2.5 }}>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: '#1E293B', mb: 0.5 }}>
                      {booking.spaceName}
                    </Typography>

                    <Typography
                      variant="body2"
                      component={RouterLink}
                      to={`/complejos/${booking.complexId}`}
                      sx={{
                        display: 'block',
                        color: '#E0AC16',
                        fontWeight: 700,
                        textDecoration: 'none',
                        mb: 1,
                        '&:hover': { textDecoration: 'underline' },
                      }}
                    >
                      {booking.complexName}
                    </Typography>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1.5 }}
                    >
                      <AccessTimeIcon sx={{ fontSize: 16 }} />
                      {duration(booking.durationMinutes)}
                    </Typography>

                    <Divider sx={{ my: 1.5 }} />

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" color="text.secondary">
                        Monto total:
                      </Typography>
                      <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1E293B' }}>
                        {money(booking.amount)}
                      </Typography>
                    </Box>
                  </CardContent>

                  <Box sx={{ p: 2, pt: 0, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    <Button
                      fullWidth
                      variant="outlined"
                      size="small"
                      startIcon={<InfoOutlinedIcon />}
                      onClick={() => setDetail(booking)}
                      sx={{ borderRadius: 2 }}
                    >
                      Ver Estado
                    </Button>

                    {cancelable && (
                      <Button
                        fullWidth
                        variant="contained"
                        color="error"
                        size="small"
                        startIcon={<CancelOutlinedIcon />}
                        onClick={() => handleCancel(booking)}
                        sx={{ borderRadius: 2, fontWeight: 700 }}
                      >
                        Cancelar Turno
                      </Button>
                    )}

                    {valorable && (
                      <Button
                        fullWidth
                        variant="contained"
                        color="primary"
                        size="small"
                        startIcon={<RateReviewIcon />}
                        onClick={() => navigate(Routes.CREATE_OPINION, { state: { bookingId: booking.id } })}
                        sx={{ borderRadius: 2, fontWeight: 800 }}
                      >
                        Calificar Experiencia
                      </Button>
                    )}
                  </Box>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Audit Trail Modal */}
      <ReservaDetailModal booking={detail} onClose={() => setDetail(null)} />
    </Container>
  );
};

export default ReservasList;
