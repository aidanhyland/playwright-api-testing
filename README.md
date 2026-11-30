# Playwright API Testing — REST Booking API

![Playwright](https://img.shields.io/badge/Playwright-1.63-2EAD33?logo=playwright) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white) ![Zod](https://img.shields.io/badge/Zod-schema_validation-3E67B1)

Automated REST API tests for a hotel booking service ([Restful-Booker](https://restful-booker.herokuapp.com/apidoc/index.html)) using **Playwright's `APIRequestContext`** — no browser needed. Includes a typed API client, **Zod** contract/schema validation, **Faker** test data, and self-cleaning fixtures.

## What this project demonstrates

| Skill | Where |
| --- | --- |
| Typed API client wrapping every endpoint | `src/api/BookingClient.ts` |
| Contract testing with strict Zod schemas | `src/schemas/booking.ts` |
| Token auth handled by a fixture | `src/fixtures/api.ts` |
| Test data factory with Faker + overrides for edge cases | `src/data/bookingFactory.ts` |
| Fixtures with automatic teardown (no leftover test data) | `booking` fixture |
| Full CRUD lifecycle: POST → GET → PUT → PATCH → DELETE | `tests/booking.write.spec.ts` |
| Negative & security tests (missing/invalid token → 403) | `tests/booking.write.spec.ts` |
| Data-driven auth tests | `tests/auth.spec.ts` |
| Response-time budget checks | `tests/booking.read.spec.ts` |
| CI with nightly run, JUnit + HTML reports | `.github/workflows/api-tests.yml` |

## Test coverage

- **Health** — `GET /ping`
- **Auth** — valid token issued; wrong password, unknown user, empty credentials rejected
- **Read** — list IDs (schema-validated), filter by guest name, get by ID matches created data exactly, 404 for unknown ID, response-time budget
- **Write** — end-to-end CRUD lifecycle, optional fields, missing required fields
- **Authorization** — update/patch/delete without or with an invalid token is refused and data is unchanged

## Example

```ts
test('returns a booking by id with the exact data that was created', async ({ api, booking }) => {
  const res = await api.get(booking.id);
  expect(res.status()).toBe(200);
  expect(BookingSchema.parse(await res.json())).toEqual(booking.data);
});
```

The `booking` fixture creates fresh data before the test and deletes it afterwards — tests are independent and run fully in parallel.

## Getting started

```bash
npm ci
npm test             # whole suite (no browsers to install)
npm run test:smoke
npm run report
```

Environment variables: `API_BASE_URL`, `API_USERNAME`, `API_PASSWORD`, `RESPONSE_BUDGET_MS`, `HTTPS_PROXY`.

> Note: `missing required fields are rejected` documents the API's current behaviour (HTTP 500). In a real engagement this would be raised as a defect — a 400 with a validation message is expected.
