import { authHandlers } from '@/mocks/handlers/auth';
import { claimsHandlers } from '@/mocks/handlers/claims';
import { dashboardHandlers } from '@/mocks/handlers/dashboard';
import { handoverHandlers } from '@/mocks/handlers/handover';
import { itemsHandlers } from '@/mocks/handlers/items';
import { matchesHandlers } from '@/mocks/handlers/matches';
import { publicHandlers } from '@/mocks/handlers/public';
import { searchHandlers } from '@/mocks/handlers/search';
import { systemHandlers } from '@/mocks/handlers/system';
import { taxonomyHandlers } from '@/mocks/handlers/taxonomy';

export const handlers = [
  ...systemHandlers,
  ...authHandlers,
  ...taxonomyHandlers,
  ...publicHandlers,
  ...dashboardHandlers,
  ...itemsHandlers,
  ...matchesHandlers,
  ...searchHandlers,
  ...claimsHandlers,
  ...handoverHandlers,
];
