export { LoginPage } from './components/LoginPage';
export { RegisterPage } from './components/RegisterPage';
export { ProtectedRoute } from './components/ProtectedRoute';
export {
  useSession,
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  AUTH_SESSION_QUERY_KEY,
} from './hooks/use-session';
export {
  AuthUserSchema,
  LoginInputSchema,
  RegisterInputSchema,
  RoleSchema,
  type AuthUser,
  type LoginInput,
  type RegisterInput,
  type UserRole,
} from './schemas/auth';
