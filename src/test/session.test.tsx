import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import Login from 'components/Login/Login';
import RegisterExtraData from 'components/Login/RegisterExtraData';
import RegisterUser from 'components/RegisterUser/RegisterUser';
import ResetPassword from 'components/Login/ResetPassword';
import PrivateRoute from 'auth/PrivateRoute';
import { getToken } from 'auth/session';
import { API, server } from './server';
import { renderAt, user } from './fixtures';

const geo = http.get('https://apis.datos.gob.ar/georef/api/provincias', () => HttpResponse.json({ provincias: [] }));

describe('sesión', () => {
  it('sin sesión una ruta privada no muestra su contenido', () => {
    renderAt(<PrivateRoute>secreto</PrivateRoute>, { path: '/privado' });
    expect(screen.queryByText('secreto')).not.toBeInTheDocument();
  });

  it('ingresa y guarda la sesión', async () => {
    server.use(http.post(`${API}/auth/login`, () => HttpResponse.json({ token: 'jwt', user })));
    renderAt(<Login />, { path: '/login' });
    await userEvent.type(screen.getByLabelText(/Correo/), 'ana@test.com');
    await userEvent.type(document.getElementById('password')!, 'password123');
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByText('otra pantalla')).toBeInTheDocument();
    expect(getToken()).toBe('jwt');
  });

  it('un error al recuperar la contraseña no muestra éxito', async () => {
    server.use(http.post(`${API}/auth/password/forgot`, () => HttpResponse.error()));
    renderAt(<Login />, { path: '/login' });
    await userEvent.type(screen.getByLabelText(/Correo/), 'ana@test.com');
    await userEvent.click(screen.getByText('¿Olvidaste tu contraseña?'));
    expect(await screen.findByText(/No se pudo conectar/)).toBeInTheDocument();
  });

  it('define la contraseña nueva con el token del enlace', async () => {
    let body: unknown;
    server.use(http.post(`${API}/auth/password/reset`, async ({ request }) => {
      body = await request.json();
      return HttpResponse.json({ message: 'ok' });
    }));
    renderAt(<ResetPassword />, { path: '/reset-password', route: '/reset-password?token=abc' });
    await userEvent.type(screen.getByLabelText('Contraseña nueva'), 'password123');
    await userEvent.type(screen.getByLabelText('Repetí la contraseña'), 'password123');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(await screen.findByText(/Contraseña actualizada/)).toBeInTheDocument();
    expect(body).toEqual({ token: 'abc', password: 'password123' });
  });

  it('el registro exige todos los datos', async () => {
    server.use(geo);
    renderAt(<RegisterUser />, { path: '/sign-up' });
    await userEvent.click(screen.getByRole('button', { name: 'Registrarme' }));
    expect(await screen.findByText('Completá todos los datos.')).toBeInTheDocument();
  });

  it('los datos faltantes del perfil se guardan en el servidor', async () => {
    let body: Record<string, string> = {};
    server.use(geo, http.put(`${API}/auth/me`, async ({ request }) => {
      body = (await request.json()) as Record<string, string>;
      return HttpResponse.json({ ...user, ...body });
    }));
    let done = false;
    renderAt(<RegisterExtraData user={user} onDone={() => (done = true)} />);
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar y Comenzar' }));
    await waitFor(() => expect(done).toBe(true));
    expect(body).toMatchObject({ phone: '351', city: 'Córdoba', birthDate: '2000-01-01' });
  });
});
