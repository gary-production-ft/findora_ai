import { http, HttpResponse } from 'msw';
import { demoDb, type DemoUserRecord } from '@/mocks/db';
import { LoginInputSchema, RegisterInputSchema } from '@/features/auth';

function toPublicUser(user: DemoUserRecord) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    campusId: user.campusId,
  };
}

export const authHandlers = [
  http.get('/api/auth/session', () => {
    const user = demoDb.users.find((u) => u.id === demoDb.currentUserId);
    if (!user) {
      return HttpResponse.json(
        { code: 'UNAUTHORIZED', message: 'Authentication required.' },
        { status: 401 },
      );
    }
    return HttpResponse.json({ user: toPublicUser(user) });
  }),

  http.post('/api/auth/login', async ({ request }) => {
    const body = (await request.json()) as unknown;
    const parsed = LoginInputSchema.safeParse(body);
    if (!parsed.success) {
      return HttpResponse.json(
        { code: 'VALIDATION_ERROR', message: 'Invalid login credentials format.' },
        { status: 400 },
      );
    }

    const emailNormalized = parsed.data.email.trim().toLowerCase();
    const user = demoDb.users.find(
      (u) => u.email.toLowerCase() === emailNormalized && u.password === parsed.data.password,
    );

    if (!user) {
      return HttpResponse.json(
        { code: 'INVALID_CREDENTIALS', message: 'Incorrect email or password.' },
        { status: 401 },
      );
    }

    demoDb.currentUserId = user.id;
    return HttpResponse.json(
      { user: toPublicUser(user) },
      {
        headers: {
          'Set-Cookie': `findora_demo_session=${user.id}; Path=/; HttpOnly; SameSite=Lax`,
        },
      },
    );
  }),

  http.post('/api/auth/register', async ({ request }) => {
    const body = (await request.json()) as unknown;
    const parsed = RegisterInputSchema.safeParse(body);
    if (!parsed.success) {
      return HttpResponse.json(
        { code: 'VALIDATION_ERROR', message: 'Please check your registration details.' },
        { status: 400 },
      );
    }

    const emailNormalized = parsed.data.email.trim().toLowerCase();
    if (demoDb.users.some((u) => u.email.toLowerCase() === emailNormalized)) {
      return HttpResponse.json(
        { code: 'EMAIL_EXISTS', message: 'An account with this campus email already exists.' },
        { status: 409 },
      );
    }

    const newUser: DemoUserRecord = {
      id: `usr-student-${String(demoDb.users.length + 1)}`,
      name: parsed.data.name.trim(),
      email: emailNormalized,
      password: parsed.data.password,
      role: 'student',
      campusId: parsed.data.campusId,
    };

    demoDb.users.push(newUser);
    demoDb.currentUserId = newUser.id;

    return HttpResponse.json(
      { user: toPublicUser(newUser) },
      {
        status: 201,
        headers: {
          'Set-Cookie': `findora_demo_session=${newUser.id}; Path=/; HttpOnly; SameSite=Lax`,
        },
      },
    );
  }),

  http.post('/api/auth/logout', () => {
    demoDb.currentUserId = null;
    return HttpResponse.json(
      { ok: true },
      {
        headers: {
          'Set-Cookie': 'findora_demo_session=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax',
        },
      },
    );
  }),
];
