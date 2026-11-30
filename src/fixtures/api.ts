import { test as base, expect } from '@playwright/test';
import { BookingClient } from '../api/BookingClient';
import { AuthTokenSchema, CreatedBookingSchema, type Booking } from '../schemas/booking';
import { buildBooking } from '../data/bookingFactory';

export const ADMIN = {
  username: process.env.API_USERNAME ?? 'admin',
  password: process.env.API_PASSWORD ?? 'password123',
};

type Fixtures = {
  /** Unauthenticated client. */
  api: BookingClient;
  /** Client that sends a fresh admin token. */
  authedApi: BookingClient;
  token: string;
  /** A booking created for the test and deleted afterwards. */
  booking: { id: number; data: Booking };
};

export const test = base.extend<Fixtures>({
  api: async ({ request }, use) => use(new BookingClient(request)),

  token: async ({ api }, use) => {
    const res = await api.createToken(ADMIN);
    expect(res.ok()).toBeTruthy();
    const { token } = AuthTokenSchema.parse(await res.json());
    await use(token);
  },

  authedApi: async ({ request, token }, use) => use(new BookingClient(request, token)),

  booking: async ({ api, authedApi }, use) => {
    const data = buildBooking();
    const res = await api.create(data);
    expect(res.status()).toBe(200);
    const { bookingid } = CreatedBookingSchema.parse(await res.json());

    await use({ id: bookingid, data });

    // Teardown: keep the shared environment clean even if the test failed.
    await authedApi.delete(bookingid);
  },
});

export { expect };
