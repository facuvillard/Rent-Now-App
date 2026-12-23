import { Alert } from '@mui/material';
import { useState } from 'react';
import { Formik } from 'formik';
import moment from 'moment';
import { errorMessage, updateMe, type User } from 'api';
import { saveUser } from 'auth/session';
import LocationFields from 'components/utils/LocationFields';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';

const RegisterExtraData = ({ user, onDone }: { user: User; onDone: () => void }) => {
  const [error, setError] = useState('');

  return (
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
      <Avatar sx={{ bgcolor: '#FCC931', color: '#1E293B', mb: 1, width: 48, height: 48 }}>
        <LockOutlinedIcon />
      </Avatar>

      <Typography component="h1" variant="h5" sx={{ fontWeight: 800, mb: 1, color: '#1E293B' }}>
        Completá tu Perfil
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
        Necesitamos unos datos adicionales para gestionar tus reservas
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Formik
        initialValues={{
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone ?? '',
          birthDate: user.birthDate ?? '',
          province: user.province ?? '',
          city: user.city ?? '',
        }}
        onSubmit={async (values) => {
          setError('');
          if (Object.values(values).some((v) => !v.trim())) return setError('Completá todos los datos.');
          try {
            saveUser(await updateMe(values));
            onDone();
          } catch (e) {
            setError(errorMessage(e));
          }
        }}
      >
        {({ handleChange, handleSubmit, isSubmitting, values, setFieldValue }) => (
          <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }} noValidate>
            <TextField margin="normal" required fullWidth label="Nombre" name="firstName" autoComplete="given-name" value={values.firstName} onChange={handleChange} />
            <TextField margin="normal" required fullWidth label="Apellido" name="lastName" autoComplete="family-name" value={values.lastName} onChange={handleChange} />
            <TextField margin="normal" required fullWidth type="tel" label="Teléfono Celular" name="phone" autoComplete="tel" value={values.phone} onChange={handleChange} />
            <TextField margin="normal" required fullWidth type="date" label="Fecha de Nacimiento" name="birthDate" InputLabelProps={{ shrink: true }} inputProps={{ max: moment().format('YYYY-MM-DD') }} value={values.birthDate} onChange={handleChange} />
            <LocationFields
              province={values.province}
              city={values.city}
              onChange={(province, city) => {
                setFieldValue('province', province);
                setFieldValue('city', city);
              }}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              color="primary"
              size="large"
              disabled={isSubmitting}
              sx={{ mt: 3, py: 1.4, fontWeight: 700, borderRadius: 2.5 }}
            >
              {isSubmitting ? <CircularProgress size={24} sx={{ color: '#1E293B' }} /> : 'Confirmar y Comenzar'}
            </Button>
          </Box>
        )}
      </Formik>
    </Paper>
  );
};

export default RegisterExtraData;
