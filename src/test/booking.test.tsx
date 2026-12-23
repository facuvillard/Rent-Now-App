import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ComplejosList from 'components/Complejos/ComplejosList/ComplejosList';
import ReserveEspacio from 'components/Complejos/ComplejoDetail/Tabs/Espacios/ReserveEspacio';
import ConfirmReserva from 'components/Reservas/ConfirmReserva';
import ReservasList from 'components/Reservas/ReservasList';
import CreateOpinion from 'components/Reservas/CreateOpinion';
import Notifications from 'components/Layout/Notifications';
import { API, server } from './server';
import { booking, complex, renderAt, signIn, space } from './fixtures';

const swal = vi.hoisted(() => vi.fn(async (..._args: unknown[]) => ({ isConfirmed: true })));
vi.mock('sweetalert2', () => ({ default: { fire: swal } }));
afterEach(() => swal.mockClear());

const geo = http.get('https://apis.datos.gob.ar/georef/api/provincias', () => HttpResponse.json({ provincias: [] }));

describe('exploración', () => {
  it('filtra por la ciudad del usuario y muestra el estado vacío', async () => {
    signIn();
    let query = '';
    server.use(geo, http.get(`${API}/auth/me`, () => HttpResponse.error()), http.get(`${API}/complexes`, ({ request }) => {
      query = new URL(request.url).search;
      return HttpResponse.json([]);
    }));
    renderAt(<ComplejosList />);
    expect(await screen.findByText('Sin resultados')).toBeInTheDocument();
    expect(decodeURIComponent(query)).toBe('?province=Córdoba&city=Córdoba');
  });

  it('muestra los complejos devueltos', async () => {
    server.use(geo, http.get(`${API}/complexes`, () => HttpResponse.json([complex])));
    renderAt(<ComplejosList />);
    expect(await screen.findByText('El Potrero')).toBeInTheDocument();
    expect(screen.getByText('Cancha Paddle')).toBeInTheDocument();
  });
});

describe('reserva', () => {
  it('pide los turnos con la duración en minutos y ofrece los espacios libres', async () => {
    let params = new URLSearchParams();
    server.use(http.get(`${API}/spaces/complex/c1/slots`, ({ request }) => {
      params = new URL(request.url).searchParams;
      return HttpResponse.json([{ startTime: '2099-01-10T20:00:00', endTime: '2099-01-10T21:00:00', availableSpaceIds: ['s1'] }]);
    }));
    renderAt(<ReserveEspacio complex={complex} spaces={[space]} />);
    await userEvent.click(await screen.findByText('20:00 - 21:00'));
    expect(screen.getByText('Cancha 1')).toBeInTheDocument();
    expect(params.get('durationMinutes')).toBe('60');
    expect(params.get('spaceType')).toBe('Cancha Paddle');
  });

  it('ante un turno ya ocupado avisa y vuelve al complejo', async () => {
    server.use(http.post(`${API}/bookings`, () => HttpResponse.json({ message: 'El turno ya está reservado' }, { status: 409 })));
    renderAt(<ConfirmReserva />, {
      path: '/confirmar',
      state: { complex, space, startTime: booking.startTime, endTime: booking.endTime, durationMinutes: 60 },
    });
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar Reserva' }));
    expect(await screen.findByText('otra pantalla')).toBeInTheDocument();
    expect(swal).toHaveBeenCalledWith(expect.objectContaining({ text: 'El turno ya está reservado' }));
  });
});

describe('mis reservas y valoración', () => {
  it('muestra el motivo si la API rechaza la cancelación y conserva el estado', async () => {
    server.use(
      http.get(`${API}/bookings/my-bookings`, () => HttpResponse.json([booking])),
      http.patch(`${API}/bookings/b1/status`, () => HttpResponse.json({ message: 'Venció el plazo' }, { status: 409 })),
    );
    renderAt(<ReservasList />);
    await userEvent.click(await screen.findByRole('button', { name: 'Cancelar Turno' }));
    await waitFor(() => expect(swal).toHaveBeenCalledWith('No se pudo cancelar la reserva', 'Venció el plazo', 'error'));
    expect(screen.getByText('CONFIRMADA')).toBeInTheDocument();
  });

  it('no ofrece cancelar fuera de plazo y muestra el historial', async () => {
    server.use(http.get(`${API}/bookings/my-bookings`, () => HttpResponse.json([{ ...booking, cancellableUntil: '2000-01-01T00:00:00' }])));
    renderAt(<ReservasList />);
    await userEvent.click(await screen.findByRole('button', { name: 'Ver Estado' }));
    expect(screen.getByText('CREADA')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cancelar Turno', hidden: true })).not.toBeInTheDocument();
  });

  it('valora una reserva finalizada', async () => {
    let body: unknown;
    server.use(
      http.get(`${API}/bookings/b1`, () => HttpResponse.json({ ...booking, status: 'FINALIZADA' })),
      http.post(`${API}/reviews`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({});
      }),
    );
    renderAt(<CreateOpinion />, { path: '/opinion', state: { bookingId: 'b1' } });
    await userEvent.click(await screen.findByRole('button', { name: 'Enviar Calificación' }));
    await waitFor(() => expect(body).toEqual({ bookingId: 'b1', score: 5, comment: '' }));
  });

  it('los avisos nuevos aparecen sin recargar', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    let list: unknown[] = [];
    server.use(http.get(`${API}/notifications`, () => HttpResponse.json(list)));
    renderAt(<Notifications />);
    await userEvent.setup({ advanceTimers: vi.advanceTimersByTime }).click(screen.getByRole('button', { name: 'Notificaciones' }));
    expect(screen.getByText(/notificaciones aún/)).toBeInTheDocument();
    list = [{ id: 'n1', type: 'RESERVA_CONFIRMADA', message: 'Reserva confirmada', read: false, bookingId: 'b1' }];
    await act(() => vi.advanceTimersByTimeAsync(31_000));
    expect(await screen.findByText('Reserva confirmada')).toBeInTheDocument();
    vi.useRealTimers();
  });
});
