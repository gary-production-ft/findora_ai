export const appConfig = {
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, ''),
  enableMsw: import.meta.env.VITE_ENABLE_MSW === 'true',
  defaultLocale: import.meta.env.VITE_DEFAULT_LOCALE === 'hi' ? 'hi' : 'en',
  googleMapsApiKey: (import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '').trim(),
  isDev: import.meta.env.DEV,
} as const;
