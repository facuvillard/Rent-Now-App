import type { BookingStatus } from 'api/types';

export const STATUS: Record<BookingStatus, { label: string; color: string }> = {
  CREADA: { label: 'CREADA', color: '#9500ae' },
  CONFIRMADA: { label: 'CONFIRMADA', color: '#0197CA' },
  EN_CURSO: { label: 'EN CURSO', color: '#5F8A2D' },
  FINALIZADA: { label: 'FINALIZADA', color: '#757575' },
  CANCELADA: { label: 'CANCELADA', color: '#FE2713' },
  SIN_CONCURRENCIA: { label: 'SIN CONCURRENCIA', color: '#FB9900' },
};
