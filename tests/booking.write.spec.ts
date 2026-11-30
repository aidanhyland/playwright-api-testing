import { test, expect } from '../src/fixtures/api';
import { BookingSchema, CreatedBookingSchema } from '../src/schemas/booking';
import { buildBooking } from '../src/data/bookingFactory';

test.describe('Booking lifecycle (CRUD)', () => {
  test('create → read → update → patch → delete @smoke', async ({ api, authedApi }) => {
    const original = buildBooking();

    const created = await api.create(original);
    expect(created.status()).toBe(200);
    const { bookingid, booking } = CreatedBookingSchema.parse(await created.json());
    expect(booking).toEqual(original);

    const updatedData = buildBooking({ depositpaid: true });
    const updated = await authedApi.update(bookingid, updatedData);
    expect(updated.status()).toBe(200);
    expect(BookingSchema.parse(await updated.json())).toEqual(updatedData);

    const patched = await authedApi.partialUpdate(bookingid, { totalprice: 999 });
    expect(patched.status()).toBe(200);
    expect(await patched.json()).toMatchObject({ ...updatedData, totalprice: 999 });

    const deleted = await authedApi.delete(bookingid);
    expect(deleted.status()).toBe(201);
    expect((await api.get(bookingid)).status()).toBe(404);
  });

  test('booking without optional additionalneeds is accepted', async ({ api, authedApi }) => {
    const { additionalneeds: _omit, ...data } = buildBooking();
    const res = await api.create(data);
    expect(res.status()).toBe(200);
    const { bookingid, booking } = CreatedBookingSchema.parse(await res.json());
    expect(booking).not.toHaveProperty('additionalneeds');
    await authedApi.delete(bookingid);
  });

  test('missing required fields are rejected', async ({ api }) => {
    const { firstname: _omit, ...invalid } = buildBooking();
    const res = await api.create(invalid);
    expect(res.status()).toBe(500); // documents current API behaviour (ideally 400)
  });
});

test.describe('Authorization', () => {
  test('update without a token is forbidden', async ({ api, booking }) => {
    const res = await api.update(booking.id, buildBooking());
    expect(res.status()).toBe(403);
  });

  test('patch with an invalid token is forbidden', async ({ api, booking }) => {
    const res = await api.partialUpdate(booking.id, { firstname: 'Hacker' }, 'invalid-token');
    expect(res.status()).toBe(403);
    const after = await (await api.get(booking.id)).json();
    expect(after.firstname).toBe(booking.data.firstname);
  });

  test('delete without a token is forbidden and booking survives', async ({ api, booking }) => {
    expect((await api.delete(booking.id)).status()).toBe(403);
    expect((await api.get(booking.id)).status()).toBe(200);
  });
});
