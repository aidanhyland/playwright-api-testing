import { test, expect } from '../src/fixtures/api';
import { BookingIdListSchema, BookingSchema } from '../src/schemas/booking';

test.describe('GET /booking', () => {
  test('lists booking ids matching the schema @smoke', async ({ api }) => {
    const res = await api.listIds();
    expect(res.status()).toBe(200);
    const ids = BookingIdListSchema.parse(await res.json());
    expect(ids.length).toBeGreaterThan(0);
  });

  test('filters by guest name', async ({ api, booking }) => {
    const res = await api.listIds({ firstname: booking.data.firstname, lastname: booking.data.lastname });
    expect(res.status()).toBe(200);
    const ids = BookingIdListSchema.parse(await res.json()).map((b) => b.bookingid);
    expect(ids).toContain(booking.id);
  });

  test('returns a booking by id with the exact data that was created', async ({ api, booking }) => {
    const res = await api.get(booking.id);
    expect(res.status()).toBe(200);
    expect(BookingSchema.parse(await res.json())).toEqual(booking.data);
  });

  test('returns 404 for a booking that does not exist', async ({ api }) => {
    const res = await api.get(999_999_999);
    expect(res.status()).toBe(404);
  });

  test('responds within the performance budget', async ({ api, booking }) => {
    const started = Date.now();
    const res = await api.get(booking.id);
    expect(res.ok()).toBeTruthy();
    expect(Date.now() - started).toBeLessThan(Number(process.env.RESPONSE_BUDGET_MS ?? 3000));
  });
});
