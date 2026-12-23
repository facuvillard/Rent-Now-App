import { Alert } from '@mui/material';
import { useState } from 'react';
import { useFormik } from 'formik';
import moment from 'moment';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import * as Routes from 'constants/routes';
import { errorMessage, register } from 'api';
import { saveSession } from 'auth/session';
import LocationFields from 'components/utils/LocationFields';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

export default function RegisterUser() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: { firstName: '', lastName: '', phone: '', email: '', birthDate: '', province: '', city: '', password: '' },
    onSubmit: async (values) => {
      setError('');
      if (Object.values(values).some((v) => !v.trim())) return setError('Completá todos los datos.');
      if (values.password.length < 8) return setError('La contraseña debe tener al menos 8 caracteres.');
      try {
        saveSession(await register({ ...values, role: 'CLIENT' }));
        navigate(Routes.COMPLEJOS);
      } catch (e) {
        setError(errorMessage(e));
      }
    },
  });

  return (
    <Container component="main" maxWidth="sm" sx={{ py: 6 }}>
      <Paper
        elevation={4}
        sx={{
          p: { xs: 3, sm: 5 },
          borderRadius: 4,
          boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Avatar sx={{ bgcolor: '#FCC931', color: '#1E293B', mb: 1.5, width: 50, height: 50 }}>
          <PersonOutlineIcon fontSize="medium" />
        </Avatar>

        <Typography component="h1" variant="h5" sx={{ fontWeight: 800, mb: 1, color: '#1E293B' }}>
          ¡Creá tu Cuenta!
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
          Completá tus datos para empezar a reservar en los mejores complejos
        </Typography>

        {error && <Alert severity="error" sx={{ width: '100%' }}>{error}</Alert>}
        <Box component="form" className="form" onSubmit={formik.handleSubmit} noValidate sx={{ width: '100%' }}>
          <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
            <TextField
              margin="normal"
              required
              fullWidth
              autoFocus
              id="firstName"
              label="Nombre"
              name="firstName"
              autoComplete="name"
              value={formik.values.firstName}
              onChange={formik.handleChange}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              id="lastName"
              label="Apellido"
              name="lastName"
              autoComplete="last-name"
              value={formik.values.lastName}
              onChange={formik.handleChange}
            />
          </Box>

          <TextField
            margin="normal"
            type="tel"
            required
            fullWidth
            id="phone"
            label="Teléfono Celular"
            name="phone"
            autoComplete="tel"
            value={formik.values.phone}
            onChange={formik.handleChange}
          />

          <TextField
            margin="normal"
            type="date"
            required
            fullWidth
            id="birthDate"
            label="Fecha de Nacimiento"
            name="birthDate"
            InputLabelProps={{ shrink: true }}
            inputProps={{ max: moment().format('YYYY-MM-DD') }}
            value={formik.values.birthDate}
            onChange={formik.handleChange}
          />

          <LocationFields
            province={formik.values.province}
            city={formik.values.city}
            onChange={(province, city) => {
              formik.setFieldValue('province', province);
              formik.setFieldValue('city', city);
            }}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            id="email"
            label="Correo Electrónico"
            name="email"
            autoComplete="email"
            value={formik.values.email}
            onChange={formik.handleChange}
          />

          <TextField
            margin="normal"
            required
            fullWidth
            name="password"
            label="Contraseña"
            type={showPassword ? 'text' : 'password'}
            id="password"
            autoComplete="new-password"
            value={formik.values.password}
            onChange={formik.handleChange}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle password visibility"
                    onClick={() => setShowPassword(!showPassword)}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            color="primary"
            size="large"
            disabled={formik.isSubmitting}
            sx={{ mt: 3, mb: 2, py: 1.4, fontWeight: 700, borderRadius: 2.5 }}
          >
            {formik.isSubmitting ? <CircularProgress size={24} sx={{ color: '#1E293B' }} /> : 'Registrarme'}
          </Button>

          <Box sx={{ textAlign: 'center', mt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              ¿Ya tenés una cuenta?{' '}
              <Box
                component={RouterLink}
                to={Routes.LOGIN}
                sx={{
                  color: '#E0AC16',
                  fontWeight: 700,
                  textDecoration: 'none',
                  '&:hover': { textDecoration: 'underline' },
                }}
              >
                Iniciá sesión acá
              </Box>
            </Typography>
          </Box>
        </Box>
      </Paper>


    </Container>
  );
}
