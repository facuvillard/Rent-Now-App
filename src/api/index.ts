import { http, unwrap } from './client';
import type { Booking, Complex, RegisterInput, Session, Slot, Space, User } from './types';

export * from './types';
export { ApiError, errorMessage } from './client';

export const login = (email: string, password: string) =>
  unwrap<Session>(http.POST('/api/auth/login', { body: { email, password } }));
export const register = (body: RegisterInput) => unwrap<Session>(http.POST('/api/auth/register', { body }));
export const forgotPassword = (email: string) => unwrap<unknown>(http.POST('/api/auth/password/forgot', { body: { email } }));
export const resetPassword = (token: string, password: string) =>
  unwrap<unknown>(http.POST('/api/auth/password/reset', { body: { token, password } }));
export const getMe = () => unwrap<User>(http.GET('/api/auth/me'));

export const getComplexes = () => unwrap<Complex[]>(http.GET('/api/complexes', { params: { query: {} } }));
export const getComplex = (id: string) => unwrap<Complex>(http.GET('/api/complexes/{id}', { params: { path: { id } } }));
export const getSpaces = (complexId: string) =>
  unwrap<Space[]>(http.GET('/api/spaces/complex/{complexId}', { params: { path: { complexId } } }));
export const getSlots = (complexId: string, date: string) =>
  unwrap<Slot[]>(http.GET('/api/spaces/complex/{complexId}/slots', { params: { path: { complexId }, query: { date } } }));

export const createBooking = (spaceId: string, startTime: string) =>
  unwrap<Booking>(http.POST('/api/bookings', { body: { spaceId, startTime } }));
export const getMyBookings = () => unwrap<Booking[]>(http.GET('/api/bookings/my-bookings'));
export const cancelBooking = (id: string) =>
  unwrap<Booking>(http.PATCH('/api/bookings/{id}/status', { params: { path: { id } }, body: { status: 'CANCELADA' } }));
