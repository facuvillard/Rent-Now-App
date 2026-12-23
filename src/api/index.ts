import { http, unwrap } from './client';
import type { Booking, Complex, Notification, ProfileInput, RegisterInput, Review, Session, Slot, Space, User } from './types';

export * from './types';
export { ApiError, errorMessage } from './client';

export const login = (email: string, password: string) =>
  unwrap<Session>(http.POST('/api/auth/login', { body: { email, password } }));
export const register = (body: RegisterInput) => unwrap<Session>(http.POST('/api/auth/register', { body }));
export const googleLogin = (idToken: string) => unwrap<Session>(http.POST('/api/auth/google', { body: { idToken } }));
export const forgotPassword = (email: string) => unwrap<unknown>(http.POST('/api/auth/password/forgot', { body: { email } }));
export const resetPassword = (token: string, password: string) =>
  unwrap<unknown>(http.POST('/api/auth/password/reset', { body: { token, password } }));
export const getMe = () => unwrap<User>(http.GET('/api/auth/me'));
export const updateMe = (body: ProfileInput) => unwrap<User>(http.PUT('/api/auth/me', { body }));

export interface ComplexFilters {
  province?: string;
  city?: string;
  spaceType?: string;
}
export const getComplexes = (query: ComplexFilters) => unwrap<Complex[]>(http.GET('/api/complexes', { params: { query } }));
export const getNearbyComplexes = (lat: number, lng: number, radius = 25000) =>
  unwrap<Complex[]>(http.GET('/api/complexes/nearby', { params: { query: { lat, lng, radius } } }));
export const getComplex = (id: string) => unwrap<Complex>(http.GET('/api/complexes/{id}', { params: { path: { id } } }));
export const getSpaces = (complexId: string) =>
  unwrap<Space[]>(http.GET('/api/spaces/complex/{complexId}', { params: { path: { complexId } } }));
export const getSpace = (id: string) => unwrap<Space>(http.GET('/api/spaces/{id}', { params: { path: { id } } }));
export const getSlots = (complexId: string, date: string, durationMinutes: number, spaceType?: string) =>
  unwrap<Slot[]>(
    http.GET('/api/spaces/complex/{complexId}/slots', {
      params: { path: { complexId }, query: { date, durationMinutes, spaceType } },
    }),
  );
export const getReviews = (complexId: string) =>
  unwrap<Review[]>(http.GET('/api/reviews/complex/{complexId}', { params: { path: { complexId } } }));

export const createBooking = (spaceId: string, startTime: string, durationMinutes: number) =>
  unwrap<Booking>(http.POST('/api/bookings', { body: { spaceId, startTime, durationMinutes } }));
export const getMyBookings = () => unwrap<Booking[]>(http.GET('/api/bookings/my-bookings'));
export const getBooking = (id: string) => unwrap<Booking>(http.GET('/api/bookings/{id}', { params: { path: { id } } }));
export const cancelBooking = (id: string, reason: string) =>
  unwrap<Booking>(http.PATCH('/api/bookings/{id}/status', { params: { path: { id } }, body: { status: 'CANCELADA', reason } }));
export const createReview = (bookingId: string, score: number, comment: string) =>
  unwrap<Review>(http.POST('/api/reviews', { body: { bookingId, score, comment } }));

export const getNotifications = () => unwrap<Notification[]>(http.GET('/api/notifications'));
export const readNotification = (id: string) =>
  unwrap<unknown>(http.PATCH('/api/notifications/{id}/read', { params: { path: { id } } }));
