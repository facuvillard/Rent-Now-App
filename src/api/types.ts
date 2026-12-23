import type { components } from './generated/schema';

type S = components['schemas'];
/** La API siempre envía todos los campos; N marca los que pueden venir nulos. */
type Res<T, N extends keyof T = never> = { [K in Exclude<keyof T, N>]-?: NonNullable<T[K]> } & {
  [K in N]-?: NonNullable<T[K]> | null;
};

export type User = Res<S['UserResponse'], 'phone' | 'province' | 'city' | 'address' | 'birthDate'>;
export type Session = { token: string; user: User };
export type DaySchedule = Res<S['DaySchedule'], 'from' | 'to'>;
export type Weekday = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';
export type BookingParameters = Res<S['BookingParameters'], 'depositPercent' | 'minHoursBeforeBooking' | 'cancellationHours'>;
export type Complex = Omit<
  Res<S['ComplexResponse'], 'phone' | 'email' | 'province' | 'city' | 'neighborhood' | 'street' | 'number' | 'latitude' | 'longitude' | 'instagram' | 'facebook' | 'twitter'>,
  'schedules' | 'bookingParameters'
> & { schedules: Partial<Record<Weekday, DaySchedule>>; bookingParameters: BookingParameters | null };
export type Space = Res<S['SpaceResponse'], 'description' | 'capacity' | 'floorType' | 'infrastructure'>;
export type Slot = Res<S['Slot']>;
export type BookingStatus = NonNullable<S['Response']['status']>;
export type HistoryEntry = Res<S['HistoryEntry'], 'reason'>;
export type Booking = Omit<
  Res<S['Response'], 'clientId' | 'clientPhone' | 'clientEmail' | 'seriesId' | 'cancellableUntil'>,
  'history'
> & { history: HistoryEntry[] };
export type Review = Res<S['ReviewResponse'], 'comment'>;
export type Notification = Res<S['NotificationResponse'], 'title' | 'complexId' | 'bookingId' | 'spaceName' | 'startTime' | 'endTime'>;
export type RegisterInput = S['Register'];
export type ProfileInput = S['ProfileUpdate'];
