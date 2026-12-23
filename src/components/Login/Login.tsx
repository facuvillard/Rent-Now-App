import React, { useState } from 'react';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Avatar from '@mui/material/Avatar';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { useFormik } from 'formik';
import { useLocation, useNavigate, Link as RouterLink, type Location } from 'react-router-dom';
import * as Routes from 'constants/routes';
import { errorMessage, forgotPassword, googleLogin, login, type Session } from 'api';
import { useAuth } from 'auth/AuthProvider';
import { saveSession } from 'auth/session';
import AlertCustom from 'components/utils/AlertCustom/AlertCustom';
import RegisterExtraData from './RegisterExtraData';
import GoogleButton from './GoogleButton';
import rentnowLogo from 'assets/Landing/rentnow-logo-landing.png';

const Login = () => {
  const [alert, setAlert] = useState<{ type: 'success' | 'error' | 'warning'; text: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const from = (location.state as { from?: Location } | null)?.from;
  const target = from ? `${from.pathname}${from.search}` : Routes.COMPLEJOS;

  const enter = async (session: Promise<Session>) => {
    setIsLoading(true);
    try {
      const data = await session;
      saveSession(data);
      if (data.user.profileComplete) navigate(target, { replace: true });
    } catch (e) {
      setAlert({ type: 'error', text: errorMessage(e) });
    } finally {
      setIsLoading(false);
    }
  };

  const formik = useFormik({
    initialValues: { email: '', password: '' },
    onSubmit: (values) => enter(login(values.email, values.password)),
  });

  const handleClickRecoverAndResetPassword = async () => {
    if (!formik.values.email) {
      setAlert({ type: 'warning', text: 'Ingresá tu email para restablecer la contraseña.' });
      return;
    }
    try {
      await forgotPassword(formik.values.email);
      setAlert({ type: 'success', text: 'Si el email está registrado, vas a recibir un enlace para definir una nueva contraseña.' });
    } catch (e) {
      setAlert({ type: 'error', text: errorMessage(e) });
    }
  };

  if (user && !user.profileComplete) {
    return (
      <Container component="main" maxWidth="sm" sx={{ py: 6 }}>
        <RegisterExtraData user={user} onDone={() => navigate(target, { replace: true })} />
      </Container>
    );
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#F8FAFC',
        py: 6,
        px: 2,
      }}
    >
      <Container maxWidth="xs">
        <Paper
          elevation={4}
          sx={{
            p: { xs: 3, sm: 4 },
            borderRadius: 4,
            boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          {/* Header */}
          <Box
            component={RouterLink}
            to={Routes.LANDING}
            sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}
          >
            <Box
              component="img"
              src={rentnowLogo}
              alt="Rent Now"
              sx={{ height: 42, objectFit: 'contain' }}
            />
          </Box>

          <Avatar sx={{ bgcolor: '#FCC931', color: '#1E293B', mb: 1, width: 48, height: 48 }}>
            <LockOutlinedIcon />
          </Avatar>

          <Typography component="h1" variant="h5" sx={{ fontWeight: 800, mb: 1, color: '#1E293B' }}>
            Iniciar Sesión
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
            Ingresá a tu cuenta para buscar y reservar canchas
          </Typography>

          {/* Form */}
          <Box component="form" onSubmit={formik.handleSubmit} noValidate sx={{ width: '100%' }}>
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Correo Electrónico"
              name="email"
              autoComplete="email"
              autoFocus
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
              autoComplete="current-password"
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

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1, mb: 2 }}>
              <Typography
                variant="body2"
                onClick={handleClickRecoverAndResetPassword}
                sx={{
                  color: 'primary.dark',
                  cursor: 'pointer',
                  fontWeight: 600,
                  '&:hover': { textDecoration: 'underline' },
                }}
              >
                ¿Olvidaste tu contraseña?
              </Typography>
            </Box>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              color="primary"
              size="large"
              disabled={isLoading}
              sx={{ py: 1.4, fontWeight: 700, borderRadius: 2.5, mb: 2.5 }}
            >
              {isLoading ? <CircularProgress size={26} sx={{ color: '#1E293B' }} /> : 'Ingresar'}
            </Button>

            <GoogleButton onToken={(idToken) => enter(googleLogin(idToken))} />

            <Box sx={{ mt: 3, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                ¿Aún no tenés una cuenta?{' '}
                <Box
                  component={RouterLink}
                  to={Routes.REGISTER_USER}
                  sx={{
                    color: '#E0AC16',
                    fontWeight: 700,
                    textDecoration: 'none',
                    '&:hover': { textDecoration: 'underline' },
                  }}
                >
                  Registrate acá
                </Box>
              </Typography>
            </Box>
          </Box>
        </Paper>
      </Container>

      <AlertCustom type={alert?.type} text={alert?.text} open={Boolean(alert)} setOpen={() => setAlert(null)} />
    </Box>
  );
};

export default Login;
