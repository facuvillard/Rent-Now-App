import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, expect, it, vi } from 'vitest';
import Login from 'components/Login/Login';
import { API, server } from './server';
import { renderAt, user } from './fixtures';

afterEach(() => {
  vi.unstubAllEnvs();
  Reflect.deleteProperty(window, 'google');
});

it('alguien nuevo que entra con Google completa los datos faltantes', async () => {
  vi.stubEnv('VITE_GOOGLE_CLIENT_ID', 'cliente-de-prueba');
  let credential: (r: { credential: string }) => void = () => {};
  window.google = {
    accounts: { id: { initialize: (c: { callback: typeof credential }) => (credential = c.callback), renderButton: () => {} } },
  } as unknown as NonNullable<Window['google']>;
  let body: unknown;
  const newUser = { ...user, phone: null, province: null, city: null, profileComplete: false };
  server.use(
    http.post(`${API}/auth/google`, async ({ request }) => {
      body = await request.json();
      return HttpResponse.json({ token: 'jwt', user: newUser });
    }),
    http.get('https://apis.datos.gob.ar/georef/api/provincias', () => HttpResponse.json({ provincias: [] })),
  );
  renderAt(<Login />, { path: '/login' });
  credential({ credential: 'id-token' });
  expect(await screen.findByText('Completá tu Perfil')).toBeInTheDocument();
  expect(body).toEqual({ idToken: 'id-token' });
});
