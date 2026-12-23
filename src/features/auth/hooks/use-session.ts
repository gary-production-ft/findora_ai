import * as React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isUnauthorizedError, registerUnauthorizedHandler } from '@/lib/api-client';
import { fetchSession, loginUser, logoutUser, registerUser } from '../api/auth-api';
import type { LoginInput, RegisterInput } from '../schemas/auth';

export const AUTH_SESSION_QUERY_KEY = ['auth', 'session'] as const;

export function useSession() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: AUTH_SESSION_QUERY_KEY,
    queryFn: ({ signal }) => fetchSession(signal),
    retry: false,
    staleTime: 60_000,
  });

  React.useEffect(() => {
    registerUnauthorizedHandler(() => {
      queryClient.setQueryData(AUTH_SESSION_QUERY_KEY, null);
    });
    return () => {
      registerUnauthorizedHandler(null);
    };
  }, [queryClient]);

  const user = isUnauthorizedError(query.error) ? null : (query.data?.user ?? null);

  return {
    ...query,
    user,
    isAuthenticated: Boolean(user),
    isSessionExpired: isUnauthorizedError(query.error),
  };
}

export function useLoginMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginInput) => loginUser(input),
    onSuccess: (data) => {
      queryClient.setQueryData(AUTH_SESSION_QUERY_KEY, data);
    },
  });
}

export function useRegisterMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RegisterInput) => registerUser(input),
    onSuccess: (data) => {
      queryClient.setQueryData(AUTH_SESSION_QUERY_KEY, data);
    },
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => logoutUser(),
    onSuccess: () => {
      queryClient.setQueryData(AUTH_SESSION_QUERY_KEY, null);
      queryClient.removeQueries({ queryKey: ['dashboard'] });
      queryClient.removeQueries({ queryKey: ['reports'] });
    },
  });
}
