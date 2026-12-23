import { createReview, errorMessage, getBooking, type Booking } from 'api';
import { dateTime } from 'utils/format';
import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Rating from "@mui/material/Rating";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import CircularProgress from "@mui/material/CircularProgress";
import StarIcon from "@mui/icons-material/Star";
import RateReviewIcon from "@mui/icons-material/RateReview";
import Swal from "sweetalert2";

import * as Routes from "constants/routes";

const CreateOpinion = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const bookingId = (location.state as { bookingId?: string } | null)?.bookingId;

  const [booking, setBooking] = useState<Booking | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(bookingId));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [puntaje, setPuntaje] = useState(5);
  const [comentario, setComentario] = useState("");

  useEffect(() => {
    if (!bookingId) return;
    getBooking(bookingId)
      .then(setBooking, () => setBooking(null))
      .finally(() => setIsLoading(false));
  }, [bookingId]);

  const handleSubmitValoracion = async () => {
    if (!booking) return;
    setIsSubmitting(true);
    try {
      await createReview(booking.id, puntaje, comentario);
      await Swal.fire({
        title: "¡Opinión enviada!",
        text: "Muchas gracias por tu calificación. Tu opinión ayuda a otros deportistas de la comunidad.",
        icon: "success",
        confirmButtonText: "Aceptar",
      });
      navigate(Routes.COMPLEJOS);
    } catch (e) {
      Swal.fire("No se pudo registrar tu opinión", errorMessage(e), "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <CircularProgress sx={{ color: "#FCC931" }} />
      </Box>
    );
  }

  if (!booking || booking.status !== "FINALIZADA" || booking.reviewed) {
    return (
      <Container maxWidth="sm" sx={{ py: 8, textAlign: "center" }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          {booking?.reviewed ? "Esta reserva ya fue valorada." : "Esta reserva no se puede valorar."}
        </Typography>
        <Button variant="contained" color="primary" onClick={() => navigate(Routes.CONSULTAR_RESERVAS)}>
          Ver mis reservas
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ py: 5 }}>
      <Paper
        elevation={4}
        sx={{
          p: { xs: 3, sm: 4 },
          borderRadius: 4,
          boxShadow: "0 10px 40px rgba(0,0,0,0.08)",
        }}
      >
        <Box sx={{ textAlign: "center", mb: 3 }}>
          <RateReviewIcon sx={{ fontSize: 44, color: "#FCC931", mb: 1 }} />
          <Typography variant="h5" sx={{ fontWeight: 800, color: "#1E293B" }}>
            Compartí tu Experiencia
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Contanos qué te parecieron las instalaciones y el servicio
          </Typography>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Reserva Summary */}
        <Box sx={{ bgcolor: "#F8FAFC", borderRadius: 3, p: 2.5, mb: 3 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "#1E293B" }}>
            {booking.complexName}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Cancha: {booking.spaceName}
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            Fecha: {dateTime(booking.startTime)}
          </Typography>
        </Box>

        {/* Rating stars */}
        <Box sx={{ textAlign: "center", mb: 3 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, color: "#1E293B" }}>
            Puntaje general:
          </Typography>
          <Rating
            name="puntaje"
            size="large"
            value={puntaje}
            onChange={(_, val) => setPuntaje(val || 5)}
            emptyIcon={<StarIcon fontSize="inherit" />}
            sx={{
              color: "#FCC931",
              fontSize: "2.8rem",
            }}
          />
        </Box>

        {/* Commentary input */}
        <TextField
          fullWidth
          multiline
          rows={4}
          label="Escribí un comentario (opcional)"
          placeholder="¿Cómo estaba la cancha, la iluminación, la atención...?"
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          sx={{ mb: 3 }}
        />

        {/* Submit */}
        <Button
          fullWidth
          variant="contained"
          color="primary"
          size="large"
          disabled={isSubmitting}
          onClick={handleSubmitValoracion}
          sx={{ py: 1.4, fontWeight: 800, borderRadius: 2.5 }}
        >
          {isSubmitting ? <CircularProgress size={24} sx={{ color: "#1E293B" }} /> : "Enviar Calificación"}
        </Button>
      </Paper>
    </Container>
  );
};

export default CreateOpinion;
