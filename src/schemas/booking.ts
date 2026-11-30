import { z } from 'zod';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'expected YYYY-MM-DD');

export const BookingSchema = z
  .object({
    firstname: z.string().min(1),
    lastname: z.string().min(1),
    totalprice: z.number().int().nonnegative(),
    depositpaid: z.boolean(),
    bookingdates: z.object({ checkin: isoDate, checkout: isoDate }).strict(),
    additionalneeds: z.string().optional(),
  })
  .strict();

export const CreatedBookingSchema = z.object({
  bookingid: z.number().int().positive(),
  booking: BookingSchema,
});

export const BookingIdListSchema = z.array(z.object({ bookingid: z.number().int().positive() }));

export const AuthTokenSchema = z.object({ token: z.string().min(10) });

export type Booking = z.infer<typeof BookingSchema>;
