import moment from 'moment';
import 'moment/dist/locale/es';

moment.locale('es');

export const time = (value: string) => moment(value).format('HH:mm');
export const shortDate = (value: string) => moment(value).format('DD/MM/YYYY');
export const dateTime = (value: string) => moment(value).format('DD/MM/YYYY HH:mm');
export const longDate = (value: string) => moment(value).format('dddd D [de] MMMM YYYY');
export const money = (value: number) => `$${value.toLocaleString('es-AR')}`;
export const duration = (minutes: number) => `${String(minutes / 60).replace('.', ',')} h`;

export const address = (c: { street: string | null; number: string | null; neighborhood?: string | null; city: string | null }) =>
  [[c.street, c.number].filter(Boolean).join(' '), c.neighborhood, c.city].filter(Boolean).join(', ');
