import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import enCommon from '@/i18n/locales/en/common.json';
import hiCommon from '@/i18n/locales/hi/common.json';
import { appConfig } from '@/lib/config';

export const resources = {
  en: {
    common: enCommon,
  },
  hi: {
    common: hiCommon,
  },
} as const;

export const supportedLocales = ['en', 'hi'] as const;
export type SupportedLocale = (typeof supportedLocales)[number];

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources,
    lng: appConfig.defaultLocale,
    fallbackLng: 'en',
    defaultNS: 'common',
    interpolation: {
      escapeValue: false,
    },
  });
}

export default i18n;
