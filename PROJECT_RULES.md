Stack: React, TypeScript (strict, no `any`), Vite, Tailwind CSS, shadcn/ui + Radix, Lucide, React Router, TanStack Query (server state), Zustand (client state only), React Hook Form + Zod, Motion, Recharts, i18next. Use current stable versions, check official docs for current APIs, and commit the lockfile.
Architecture: feature-based. src/app (router, providers, layouts), src/components (shared UI), src/features/<name> (components, hooks, api, schemas, types, tests), src/lib. Features import each other only through a public index file.
API: all data goes through a typed client. Define each endpoint with Zod schemas, document it in docs/api-contract.md, and mock it with MSW. No hard-coded data inside components. Switching to the real backend must need only configuration.
Security: the frontend never enforces security. Permissions, OTP, QR tokens, claim decisions and match scores come from the server. No secrets in client code. Prefer httpOnly cookie sessions; never keep tokens in localStorage.
States: every data view has loading, empty, error, offline and permission-denied states.
Accessibility: WCAG 2.2 AA, full keyboard use, visible focus, labelled controls, reduced-motion support, and no status shown by colour alone.
Responsive: design from 360px upward.
Text: every user-facing string goes through i18next from day one.
Privacy: collect only what is needed. Never expose another student's contact details or precise location.
Honesty: a match score is a ranking score, not a probability of ownership. Never label it as certainty. Label all demo data.
Quality: ESLint, Prettier, Vitest + Testing Library, Playwright for critical flows, CI running typecheck, lint, test and build.
Process: work one milestone at a time. After each, run all checks, report what passed and what failed, list assumptions, then stop. Never claim a check passed without running it.
