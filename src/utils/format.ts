const pad = (n: number) => String(n).padStart(2, '0');

export const toDateInput = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const time = (value: string) => `${pad(new Date(value).getHours())}:${pad(new Date(value).getMinutes())}`;
export const longDate = (value: string) =>
  new Date(value).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
export const money = (value: number) => `$${value.toLocaleString('es-AR')}`;

export const address = (c: { street: string | null; number: string | null; neighborhood?: string | null; city: string | null }) =>
  [[c.street, c.number].filter(Boolean).join(' '), c.neighborhood, c.city].filter(Boolean).join(', ');
export const mapsUrl = (c: Parameters<typeof address>[0] & { province: string | null }) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([address(c), c.province].filter(Boolean).join(', '))}`;
