import { http, HttpResponse } from 'msw';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import ComplexList from 'components/Complejos/ComplexList';
import { mapsUrl } from 'utils/format';
import { complex, renderAt } from './fixtures';
import { API, server } from './server';

describe('mapa', () => {
  it('muestra un pin por complejo ubicado y avisa cuántos faltan', async () => {
    server.use(http.get(`${API}/complexes`, () =>
      HttpResponse.json([{ ...complex, latitude: -31.4, longitude: -64.2 }, { ...complex, id: 'c2', name: 'La Cantera' }])));
    renderAt(<ComplexList />);
    await userEvent.click(await screen.findByRole('button', { name: 'Mapa' }));
    await userEvent.click(await screen.findByRole('button', { name: 'El Potrero' }));
    expect(await screen.findByRole('link', { name: 'El Potrero' })).toHaveAttribute('href', '/complejos/c1');
    expect(screen.getByText('1 complejo sin ubicación: está solo en la lista.')).toBeInTheDocument();
  });

  it('enlaza a OpenStreetMap, al punto o a la dirección', () => {
    expect(mapsUrl({ ...complex, latitude: -31.4, longitude: -64.2 })).toBe(
      'https://www.openstreetmap.org/?mlat=-31.4&mlon=-64.2#map=17/-31.4/-64.2');
    expect(mapsUrl(complex)).toContain('openstreetmap.org/search?query=Col%C3%B3n%2010');
  });
});
