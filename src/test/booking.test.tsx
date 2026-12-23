import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { groupSlots } from 'components/Complejos/groupSlots';
import DayStrip from 'components/Complejos/DayStrip';
import { toDateInput } from 'utils/format';
import ComplexList from 'components/Complejos/ComplexList';
import ComplexPage from 'components/Complejos/ComplexPage';
import MyBookings from 'components/Reservas/MyBookings';
import { API, server } from './server';
import { booking, complex, renderAt, signIn, space, user } from './fixtures';

const slot = { startTime: '2099-01-10T20:00:00', endTime: '2099-01-10T21:30:00', availableSpaceIds: ['s1'] };

function openComplex() {
  server.use(
    http.get(`${API}/auth/me`, () => HttpResponse.json(user)),
    http.get(`${API}/complexes/c1`, () => HttpResponse.json(complex)),
    http.get(`${API}/spaces/complex/c1`, () => HttpResponse.json([space])),
    http.get(`${API}/spaces/complex/c1/slots`, () => HttpResponse.json([slot])),
  );
  renderAt(<ComplexPage />, { path: '/complejos/:idComplejo', route: '/complejos/c1?fecha=2099-01-10' });
}

describe('exploración', () => {
  it('lista sin sesión y filtra por ciudad', async () => {
    const other = { ...complex, id: 'c2', name: 'La Cantera', city: 'Villa María' };
    server.use(http.get(`${API}/complexes`, () => HttpResponse.json([complex, other])));
    renderAt(<ComplexList />);
    expect(await screen.findByText('La Cantera')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('combobox', { name: /Ciudad/ }));
    await userEvent.click(screen.getByRole('option', { name: 'Córdoba' }));
    expect(screen.queryByText('La Cantera')).not.toBeInTheDocument();
    expect(screen.getByText('El Potrero')).toBeInTheDocument();
    // Sin foto se muestra la imagen del deporte.
    expect(document.querySelector('img')).toHaveAttribute('src', expect.stringContaining('paddle'));
  });
});

describe('deportes', () => {
  it('filtra con un toque y no pide ciudad si hay una sola', async () => {
    const other = { ...complex, id: 'c2', name: 'La Cantera', spaceTypes: ['Fútbol 5'] };
    server.use(http.get(`${API}/complexes`, () => HttpResponse.json([complex, other])));
    renderAt(<ComplexList />);
    await userEvent.click(await screen.findByRole('button', { name: 'Fútbol 5' }));
    expect(screen.getByText('La Cantera')).toBeInTheDocument();
    expect(screen.queryByText('El Potrero')).not.toBeInTheDocument();
    expect(document.querySelector('img')).toHaveAttribute('src', expect.stringContaining('futbol'));
    expect(screen.queryByRole('combobox', { name: /Ciudad/ })).not.toBeInTheDocument();
  });
});

describe('día y horarios', () => {
  it('agrupa por momento del día y deja la madrugada en la noche', () => {
    const at = (startTime: string) => ({ ...slot, startTime });
    const groups = groupSlots('2099-01-10', [at('2099-01-11T00:00:00'), at('2099-01-10T20:00:00'), at('2099-01-10T12:00:00')]);
    expect(groups.map((g) => [g.name, g.slots.map((s) => s.startTime.slice(11, 16))])).toEqual([
      ['Tarde', ['12:00']],
      ['Noche', ['20:00', '00:00']],
    ]);
  });

  it('ofrece 14 días y cualquier otra fecha', async () => {
    const chosen: string[] = [];
    renderAt(<DayStrip value={toDateInput(new Date())} onChange={(d) => chosen.push(d)} />);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    await userEvent.click(screen.getByRole('button', { name: /^Mañana/ }));
    fireEvent.change(screen.getByLabelText('Otra fecha'), { target: { value: '2099-03-01' } });
    expect(chosen).toEqual([toDateInput(tomorrow), '2099-03-01']);
    expect(within(screen.getByRole('group', { name: 'Elegir día' })).getAllByRole('button')).toHaveLength(15);
  });
});

describe('reserva', () => {
  it('muestra el precio del turno completo', async () => {
    openComplex();
    expect(await screen.findByText('$1.500')).toBeInTheDocument();
    expect(screen.getByText('por 90 min')).toBeInTheDocument();
  });

  it('sin sesión muestra los horarios y pide ingresar al confirmar', async () => {
    openComplex();
    await userEvent.click(await screen.findByRole('button', { name: '20:00' }));
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar para reservar' }));
    expect(await screen.findByText('otra pantalla')).toBeInTheDocument();
  });

  it('confirma y muestra el importe que devuelve la API', async () => {
    signIn();
    let body: unknown;
    server.use(http.post(`${API}/bookings`, async ({ request }) => {
      body = await request.json();
      return HttpResponse.json({ ...booking, amount: 1700 });
    }));
    openComplex();
    await userEvent.click(await screen.findByRole('button', { name: '20:00' }));
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(await screen.findByText('¡Turno reservado!')).toBeInTheDocument();
    expect(screen.getByText('$1.700')).toBeInTheDocument();
    expect(body).toEqual({ spaceId: 's1', startTime: slot.startTime });
  });

  it('ante un 409 muestra el motivo y no informa éxito', async () => {
    signIn();
    server.use(http.post(`${API}/bookings`, () => HttpResponse.json({ message: 'El turno ya está reservado' }, { status: 409 })));
    openComplex();
    await userEvent.click(await screen.findByRole('button', { name: '20:00' }));
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(await screen.findByText('El turno ya está reservado')).toBeInTheDocument();
    expect(screen.queryByText('¡Turno reservado!')).not.toBeInTheDocument();
  });
});

describe('mis reservas', () => {
  it('cancela un turno próximo', async () => {
    let status = 'CONFIRMADA';
    server.use(
      http.get(`${API}/bookings/my-bookings`, () => HttpResponse.json([{ ...booking, status }])),
      http.patch(`${API}/bookings/b1/status`, () => {
        status = 'CANCELADA';
        return HttpResponse.json({ ...booking, status });
      }),
    );
    renderAt(<MyBookings />);
    await userEvent.click(await screen.findByRole('button', { name: 'Cancelar' }));
    await userEvent.click(screen.getByRole('button', { name: 'Sí, cancelar' }));
    await waitFor(() => expect(screen.getByText('Cancelada')).toBeInTheDocument());
  });

  it('separa las pasadas y no ofrece cancelar fuera de plazo', async () => {
    server.use(http.get(`${API}/bookings/my-bookings`, () => HttpResponse.json([
      { ...booking, cancellableUntil: '2000-01-01T00:00:00' },
      { ...booking, id: 'b0', startTime: '2000-01-01T20:00:00', endTime: '2000-01-01T21:00:00' },
    ])));
    renderAt(<MyBookings />);
    const past = await screen.findByRole('region', { name: 'Pasadas' });
    expect(within(past).getByText('Confirmada')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cancelar' })).not.toBeInTheDocument();
  });
});
