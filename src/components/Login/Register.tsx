import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Paper, TextField, Typography } from '@mui/material';
import { errorMessage, register } from 'api';
import { saveSession } from 'auth/session';
import { LOGIN } from 'constants/routes';
import { useReturnTo } from './Login';

const FIELDS = [
  ['firstName', 'Nombre', 'given-name', 'text'],
  ['lastName', 'Apellido', 'family-name', 'text'],
  ['email', 'Email', 'email', 'email'],
  ['phone', 'Teléfono', 'tel', 'tel'],
  ['password', 'Contraseña', 'new-password', 'password'],
] as const;

export default function Register() {
  const [value, setValue] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { state, target } = useReturnTo();
  const navigate = useNavigate();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (Object.values(value).some((v) => !v.trim())) return setError('Completá todos los datos.');
    if (value.password.length < 8) return setError('La contraseña debe tener al menos 8 caracteres.');
    setBusy(true);
    setError('');
    try {
      saveSession(await register(value));
      navigate(target, { replace: true });
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  };

  return (
    <Paper sx={{ p: { xs: 2.5, sm: 4 }, maxWidth: 420, mx: 'auto' }}>
      <Typography component="h1" variant="h5" fontWeight={800}>Crear una cuenta</Typography>
      {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
      <Box component="form" onSubmit={submit} noValidate>
        {FIELDS.map(([key, label, autoComplete, type]) => (
          <TextField key={key} margin="normal" fullWidth label={label} type={type} autoComplete={autoComplete} value={value[key]} onChange={(e) => setValue({ ...value, [key]: e.target.value })} />
        ))}
        <Button type="submit" fullWidth variant="contained" disabled={busy} sx={{ mt: 2 }}>Registrarme</Button>
      </Box>
      <Button fullWidth component={Link} to={LOGIN} state={state} sx={{ mt: 1 }}>Ya tengo cuenta</Button>
    </Paper>
  );
}
