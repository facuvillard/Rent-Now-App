import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { ApiError, getMyBookings, login } from 'api';
import { getToken } from 'auth/session';
import { API, server } from './server';
import { signIn } from './fixtures';

describe('cliente de la API', () => {
  it('envía el token y cierra la sesión ante un 401', async () => {
    signIn();
    let header: string | null = null;
    server.use(http.get(`${API}/bookings/my-bookings`, ({ request }) => {
      header = request.headers.get('authorization');
      return HttpResponse.json({ message: 'Sesión vencida' }, { status: 401 });
    }));
    await expect(getMyBookings()).rejects.toThrow('Sesión vencida');
    expect(header).toBe('Bearer t');
    expect(getToken()).toBeNull();
  });

  it('expone el estado y el mensaje de error de la API', async () => {
    server.use(http.post(`${API}/auth/login`, () => HttpResponse.json({ message: 'Credenciales inválidas' }, { status: 401 })));
    const error = await login('a@a.com', 'x').catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect([error.status, error.message]).toEqual([401, 'Credenciales inválidas']);
  });

  it('informa cuando la API no responde', async () => {
    server.use(http.post(`${API}/auth/login`, () => HttpResponse.error()));
    await expect(login('a@a.com', 'x')).rejects.toThrow('No se pudo conectar');
  });
});
