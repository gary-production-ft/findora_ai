import type { TFunction } from 'i18next';

export function resolveValidationMessage(t: TFunction, message?: string): string | undefined {
  if (!message) {
    return undefined;
  }
  return message.startsWith('validation.') ? t(message) : message;
}
