import { z } from 'zod';

export const RoleSchema = z.enum(['student', 'moderator', 'admin']);
export type UserRole = z.infer<typeof RoleSchema>;

export const AuthUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  role: RoleSchema,
  campusId: z.string(),
});

export type AuthUser = z.infer<typeof AuthUserSchema>;

export const SessionResponseSchema = z.object({
  user: AuthUserSchema,
});

export const LoginInputSchema = z.object({
  email: z.email({ error: 'validation.emailInvalid' }),
  password: z.string().min(8, { error: 'validation.passwordMin' }),
});

export type LoginInput = z.infer<typeof LoginInputSchema>;

export const RegisterInputSchema = z
  .object({
    name: z.string().min(2, { error: 'validation.nameMin' }).max(80),
    email: z.email({ error: 'validation.emailInvalid' }),
    campusId: z.string().min(1, { error: 'validation.campusRequired' }),
    password: z.string().min(8, { error: 'validation.passwordMin' }),
    confirmPassword: z.string().min(8, { error: 'validation.confirmPasswordMin' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    error: 'validation.passwordsMismatch',
  });

export type RegisterInput = z.infer<typeof RegisterInputSchema>;
