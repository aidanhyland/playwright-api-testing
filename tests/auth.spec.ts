import { test, expect, ADMIN } from '../src/fixtures/api';
import { AuthTokenSchema } from '../src/schemas/booking';

test.describe('POST /auth', () => {
  test('valid credentials return a token @smoke', async ({ api }) => {
    const res = await api.createToken(ADMIN);
    expect(res.status()).toBe(200);
    AuthTokenSchema.parse(await res.json());
  });

  const badCredentials = [
    { case: 'wrong password', creds: { username: ADMIN.username, password: 'wrong' } },
    { case: 'unknown user', creds: { username: 'nobody', password: ADMIN.password } },
    { case: 'empty credentials', creds: { username: '', password: '' } },
  ];

  for (const { case: name, creds } of badCredentials) {
    test(`rejects ${name}`, async ({ api }) => {
      const res = await api.createToken(creds);
      const body = await res.json();
      expect(body).toEqual({ reason: 'Bad credentials' });
      expect(body).not.toHaveProperty('token');
    });
  }
});
