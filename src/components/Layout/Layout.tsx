import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AppBar, Box, Button, Container, Toolbar } from '@mui/material';
import { useAuth } from 'auth/AuthProvider';
import { clearSession } from 'auth/session';
import * as Routes from 'constants/routes';
import logo from 'assets/Landing/rentnow-logo-landing.png';

export default function Layout({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const link = { color: '#FAFAFA', fontWeight: 600 };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#F8FAFC' }}>
      <AppBar position="sticky" sx={{ bgcolor: '#1E293B' }}>
        <Toolbar sx={{ gap: 1, flexWrap: 'wrap' }}>
          <Link to={Routes.HOME} style={{ display: 'flex', marginRight: 'auto' }}>
            <Box component="img" src={logo} alt="Rent Now" sx={{ height: 34 }} />
          </Link>
          {user ? (
            <>
              <Button component={Link} to={Routes.MIS_RESERVAS} sx={link}>Mis reservas</Button>
              <Button onClick={() => (navigate(Routes.HOME), clearSession())} sx={link}>Salir</Button>
            </>
          ) : (
            // En el ingreso y el registro no se muestra: pisaría a dónde hay que volver.
            location.pathname !== Routes.LOGIN && location.pathname !== Routes.REGISTER_USER && (
              <Button component={Link} to={Routes.LOGIN} state={{ from: location }} sx={link}>Ingresar</Button>
            )
          )}
        </Toolbar>
      </AppBar>
      <Container component="main" maxWidth="md" sx={{ py: 3 }}>{children}</Container>
    </Box>
  );
}
