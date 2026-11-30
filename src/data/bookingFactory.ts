import { faker } from '@faker-js/faker';
import { type Booking } from '../schemas/booking';

const toIsoDate = (d: Date): string => d.toISOString().slice(0, 10);

/** Builds a realistic, valid booking. Pass overrides to shape edge cases. */
export const buildBooking = (overrides: Partial<Booking> = {}): Booking => {
  const checkin = faker.date.soon({ days: 30 });
  const checkout = faker.date.soon({ days: 10, refDate: checkin });
  return {
    firstname: faker.person.firstName(),
    lastname: faker.person.lastName(),
    totalprice: faker.number.int({ min: 50, max: 2000 }),
    depositpaid: faker.datatype.boolean(),
    bookingdates: { checkin: toIsoDate(checkin), checkout: toIsoDate(checkout) },
    additionalneeds: faker.helpers.arrayElement(['Breakfast', 'Late checkout', 'Airport transfer']),
    ...overrides,
  };
};
