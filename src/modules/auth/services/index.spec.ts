import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '@/tests/setup';
import { authServices } from '.';

const LOGIN = '*/login';
const credentials = { identifier: 'ann@mail.test', password: 'correct-horse-battery' };

describe('authServices.login', () => {
  it('posts the credentials and returns the response body', async () => {
    let sent: unknown;
    server.use(
      http.post(LOGIN, async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json({ data: { access_token: 'a1' } });
      })
    );

    await expect(authServices.login(credentials)).resolves.toEqual({
      data: { access_token: 'a1' },
    });
    expect(sent).toEqual(credentials);
  });

  it('rejects with the response when the server refuses', async () => {
    server.use(http.post(LOGIN, () => HttpResponse.json({ message: 'no' }, { status: 401 })));

    await expect(authServices.login(credentials)).rejects.toMatchObject({
      response: { status: 401 },
    });
  });
});
