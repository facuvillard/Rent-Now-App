import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import Login from 'components/Login/Login';
import Register from 'components/Login/Register';
import ResetPassword from 'components/Login/ResetPassword';
import PrivateRoute from 'auth/PrivateRoute';
import { getToken } from 'auth/session';
import { API, server } from './server';
import { renderAt, user } from './fixtures';

describe('sesión', () => {
  it('sin sesión una ruta privada no muestra su contenido', () => {
    renderAt(<PrivateRoute>secreto</PrivateRoute>, { path: '/privado' });
    expect(screen.queryByText('secreto')).not.toBeInTheDocument();
  });

  it('ingresa y guarda la sesión', async () => {
    server.use(http.post(`${API}/auth/login`, () => HttpResponse.json({ token: 'jwt', user })));
    renderAt(<Login />, { path: '/login' });
    await userEvent.type(screen.getByLabelText('Email'), 'ana@test.com');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'password123');
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByText('otra pantalla')).toBeInTheDocument();
    expect(getToken()).toBe('jwt');
  });

  it('un error al recuperar la contraseña no muestra éxito', async () => {
    server.use(http.post(`${API}/auth/password/forgot`, () => HttpResponse.error()));
    renderAt(<Login />, { path: '/login' });
    await userEvent.type(screen.getByLabelText('Email'), 'ana@test.com');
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

  it('registra con los cinco datos y deja la sesión iniciada', async () => {
    let body: unknown;
    server.use(http.post(`${API}/auth/register`, async ({ request }) => {
      body = await request.json();
      return HttpResponse.json({ token: 'jwt', user });
    }));
    renderAt(<Register />, { path: '/sign-up' });
    await userEvent.click(screen.getByRole('button', { name: 'Registrarme' }));
    expect(screen.getByText('Completá todos los datos.')).toBeInTheDocument();
    const data = { firstName: 'Ana', lastName: 'Pérez', email: 'ana@test.com', phone: '351', password: 'password123' };
    for (const [label, value] of [['Nombre', data.firstName], ['Apellido', data.lastName], ['Email', data.email], ['Teléfono', data.phone], ['Contraseña', data.password]]) {
      await userEvent.type(screen.getByLabelText(label), value);
    }
    await userEvent.click(screen.getByRole('button', { name: 'Registrarme' }));
    expect(await screen.findByText('otra pantalla')).toBeInTheDocument();
    expect(body).toEqual(data);
    expect(getToken()).toBe('jwt');
  });
});
