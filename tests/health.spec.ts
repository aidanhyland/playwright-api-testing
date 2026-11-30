import { test, expect } from '../src/fixtures/api';

test('health check responds @smoke', async ({ api }) => {
  const res = await api.ping();
  expect(res.status()).toBe(201);
});
