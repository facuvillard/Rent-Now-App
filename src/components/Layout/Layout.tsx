import { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AppBar, Box, Button, Container, IconButton, Menu, MenuItem, Toolbar } from '@mui/material';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { useAuth } from 'auth/AuthProvider';
import { clearSession } from 'auth/session';
import * as Routes from 'constants/routes';
import logo from 'assets/logo-horizontal-blanco.png';

export default function Layout({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const leave = () => {
    setAnchor(null);
    navigate(Routes.HOME);
    clearSession();
  };

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <AppBar position="sticky">
        <Container maxWidth="md" disableGutters>
          <Toolbar sx={{ gap: 0.5 }}>
            <Link to={Routes.HOME} style={{ display: 'flex', marginRight: 'auto' }}>
              <Box component="img" src={logo} alt="Rent Now, inicio" sx={{ height: 30 }} />
            </Link>
            {user ? (
              <>
                <Button color="inherit" component={Link} to={Routes.MIS_RESERVAS}>Mis reservas</Button>
                <IconButton color="inherit" edge="end" aria-label="Mi cuenta" onClick={(e) => setAnchor(e.currentTarget)}>
                  <AccountCircleIcon />
                </IconButton>
                <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
                  <MenuItem disabled>{user.email}</MenuItem>
                  <MenuItem onClick={leave}>Cerrar sesión</MenuItem>
                </Menu>
              </>
            ) : (
              // En el ingreso y el registro no se muestra: pisaría a dónde hay que volver.
              location.pathname !== Routes.LOGIN && location.pathname !== Routes.REGISTER_USER && (
                <Button color="inherit" component={Link} to={Routes.LOGIN} state={{ from: location }}>Ingresar</Button>
              )
            )}
          </Toolbar>
        </Container>
      </AppBar>
      <Container component="main" maxWidth="md" sx={{ px: { xs: 2, sm: 3 }, py: 3 }}>{children}</Container>
    </Box>
  );
}
