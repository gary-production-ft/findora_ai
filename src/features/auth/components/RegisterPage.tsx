import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { UserPlus } from 'lucide-react';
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
  SelectField,
} from '@/components/ui';
import { ApiError, apiRequest } from '@/lib/api-client';
import { TaxonomyLocationsResponseSchema } from '@/lib/schemas/taxonomy';
import { useRegisterMutation } from '../hooks/use-session';
import { RegisterInputSchema, type RegisterInput } from '../schemas/auth';

export function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const registerMutation = useRegisterMutation();

  const taxonomyQuery = useQuery({
    queryKey: ['taxonomy', 'locations'],
    queryFn: ({ signal }) =>
      apiRequest('/api/taxonomy/locations', {
        schema: TaxonomyLocationsResponseSchema,
        signal,
      }),
  });

  const form = useForm<RegisterInput>({
    resolver: zodResolver(RegisterInputSchema),
    defaultValues: {
      name: '',
      email: '',
      campusId: 'campus-north',
      password: '',
      confirmPassword: '',
    },
  });

  const campusOptions = taxonomyQuery.data?.campuses.map((c) => ({
    value: c.id,
    label: c.name,
  })) ?? [{ value: 'campus-north', label: 'North Engineering Quad' }];

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await registerMutation.mutateAsync(values);
      void navigate('/student', { replace: true });
    } catch {
      // Displayed below
    }
  });

  const errorMessage =
    registerMutation.error instanceof ApiError
      ? registerMutation.error.message
      : registerMutation.error
        ? t('states.errorDescription')
        : null;

  return (
    <main
      id="main-content"
      className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-bg bg-grid-pattern bg-radial-glow px-4 py-12"
    >
      <Card className="w-full max-w-md">
        <CardHeader>
          <Badge variant="primary" icon={<UserPlus className="h-3 w-3" />} className="w-fit">
            {t('brand.name')}
          </Badge>
          <CardTitle className="mt-2 text-2xl">{t('auth.registerTitle')}</CardTitle>
          <CardDescription>{t('auth.registerSubtitle')}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={(e) => void onSubmit(e)} className="space-y-4" noValidate>
            <Input
              label={t('auth.fullName')}
              autoComplete="name"
              placeholder="Meera Kulkarni"
              required
              error={form.formState.errors.name?.message}
              {...form.register('name')}
            />
            <Input
              label={t('auth.email')}
              type="email"
              autoComplete="email"
              placeholder="meera@campus.edu"
              required
              error={form.formState.errors.email?.message}
              {...form.register('email')}
            />
            <Controller
              control={form.control}
              name="campusId"
              render={({ field }) => (
                <SelectField
                  label={t('auth.primaryCampus')}
                  value={field.value}
                  onValueChange={field.onChange}
                  options={campusOptions}
                  error={form.formState.errors.campusId?.message}
                  required
                />
              )}
            />
            <Input
              label={t('auth.password')}
              type="password"
              autoComplete="new-password"
              required
              error={form.formState.errors.password?.message}
              {...form.register('password')}
            />
            <Input
              label={t('auth.confirmPassword')}
              type="password"
              autoComplete="new-password"
              required
              error={form.formState.errors.confirmPassword?.message}
              {...form.register('confirmPassword')}
            />

            {errorMessage ? (
              <p
                role="alert"
                className="rounded-[10px] border border-danger/40 bg-danger-surface px-3 py-2 text-xs font-medium text-danger"
              >
                {errorMessage}
              </p>
            ) : null}

            <Button type="submit" className="w-full" loading={registerMutation.isPending}>
              {t('auth.registerButton')}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-between text-xs text-text-secondary">
          <span>{t('auth.hasAccount')}</span>
          <Link to="/login" className="font-semibold text-primary hover:underline">
            {t('nav.login')}
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}
