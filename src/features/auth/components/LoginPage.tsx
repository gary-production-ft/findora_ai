import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ShieldCheck } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
} from '@/components/ui';
import { ApiError } from '@/lib/api-client';
import { useLoginMutation } from '../hooks/use-session';
import { LoginInputSchema, type LoginInput } from '../schemas/auth';

export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const loginMutation = useLoginMutation();

  const nextPath = searchParams.get('next') ?? '/student';
  const expiredReason = searchParams.get('reason') === 'expired';

  const form = useForm<LoginInput>({
    resolver: zodResolver(LoginInputSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await loginMutation.mutateAsync(values);
      void navigate(nextPath.startsWith('/') ? nextPath : '/student', { replace: true });
    } catch {
      // Handled by mutation error banner below
    }
  });

  const errorMessage =
    loginMutation.error instanceof ApiError
      ? loginMutation.error.message
      : loginMutation.error
        ? t('states.errorDescription')
        : null;

  return (
    <main
      id="main-content"
      className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-bg bg-grid-pattern bg-radial-glow px-4 py-12"
    >
      <div className="w-full max-w-md space-y-4">
        {expiredReason ? (
          <div
            role="status"
            className="rounded-[12px] border border-warning/40 bg-warning-surface px-4 py-3 text-xs text-warning"
          >
            {t('auth.sessionExpired')}
          </div>
        ) : null}

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <Badge variant="primary" icon={<ShieldCheck className="h-3 w-3" />}>
                {t('brand.name')}
              </Badge>
              <Badge variant="default">{t('common.demoBadge')}</Badge>
            </div>
            <CardTitle className="mt-2 text-2xl">{t('auth.loginTitle')}</CardTitle>
            <CardDescription>{t('auth.loginSubtitle')}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => void onSubmit(e)} className="space-y-4" noValidate>
              <Input
                label={t('auth.email')}
                type="email"
                autoComplete="email"
                placeholder="aarav@campus.edu"
                required
                error={form.formState.errors.email?.message}
                {...form.register('email')}
              />
              <Input
                label={t('auth.password')}
                type="password"
                autoComplete="current-password"
                required
                error={form.formState.errors.password?.message}
                {...form.register('password')}
              />

              {errorMessage ? (
                <p
                  role="alert"
                  className="rounded-[10px] border border-danger/40 bg-danger-surface px-3 py-2 text-xs font-medium text-danger"
                >
                  {errorMessage}
                </p>
              ) : null}

              <Button type="submit" className="w-full" loading={loginMutation.isPending}>
                {t('auth.signInButton')}
              </Button>
            </form>

            <div className="mt-5 rounded-[12px] border border-border bg-surface-muted/80 p-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-text-primary">{t('auth.demoHelperTitle')}</span>
                <Badge variant="default">{t('common.demoBadge')}</Badge>
              </div>
              <p className="mt-1 font-mono text-[11px] text-text-secondary">
                aarav@campus.edu · Password123!
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-2.5 w-full"
                onClick={() => {
                  form.setValue('email', 'aarav@campus.edu', { shouldValidate: true });
                  form.setValue('password', 'Password123!', { shouldValidate: true });
                }}
              >
                {t('auth.demoHelperUse')}
              </Button>
            </div>
          </CardContent>
          <CardFooter className="justify-between text-xs text-text-secondary">
            <span>{t('auth.noAccount')}</span>
            <Link to="/register" className="font-semibold text-primary hover:underline">
              {t('nav.register')}
            </Link>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
