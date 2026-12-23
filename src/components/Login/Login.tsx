import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, type Location } from 'react-router-dom';
import { Alert, Box, Button, TextField } from '@mui/material';
import { errorMessage, forgotPassword, login } from 'api';
import { saveSession } from 'auth/session';
import { HOME, REGISTER_USER } from 'constants/routes';
import PasswordField from 'components/utils/PasswordField';
import AuthCard from './AuthCard';

/** A dónde volver después de ingresar o registrarse. */
export function useReturnTo() {
  const state = useLocation().state as { from?: Location } | null;
  const from = state?.from;
  return { state, target: from ? `${from.pathname}${from.search}` : HOME };
}

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState<{ severity: 'success' | 'error' | 'warning'; text: string }>();
  const [busy, setBusy] = useState(false);
  const { state, target } = useReturnTo();
  const navigate = useNavigate();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      saveSession(await login(email, password));
      navigate(target, { replace: true });
    } catch (e) {
      setNotice({ severity: 'error', text: errorMessage(e) });
      setBusy(false);
    }
  };

  const recover = async () => {
    if (!email) return setNotice({ severity: 'warning', text: 'Ingresá tu email para restablecer la contraseña.' });
    try {
      await forgotPassword(email);
      setNotice({ severity: 'success', text: 'Si el email está registrado, vas a recibir un enlace para definir una nueva contraseña.' });
    } catch (e) {
      setNotice({ severity: 'error', text: errorMessage(e) });
    }
  };

  return (
    <AuthCard title="Ingresar">
      {notice && <Alert severity={notice.severity} sx={{ mt: 2 }}>{notice.text}</Alert>}
      <Box component="form" onSubmit={submit} noValidate>
        <TextField margin="normal" fullWidth label="Email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <PasswordField label="Contraseña" value={password} onChange={setPassword} />
        <Button type="submit" fullWidth variant="contained" disabled={busy} sx={{ mt: 2 }}>Ingresar</Button>
      </Box>
      <Button fullWidth onClick={recover} sx={{ mt: 1 }}>¿Olvidaste tu contraseña?</Button>
      <Button fullWidth component={Link} to={REGISTER_USER} state={state}>Crear una cuenta</Button>
    </AuthCard>
  );
}
