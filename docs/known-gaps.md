# Known Gaps & Deferred Items

This file tracks intentional placeholders and deferred scope across milestones.

| Area                                                      | Current State                                                                                           | Planned Milestone | Notes                                                                                                                                              |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Notifications, AI Assistant, Settings                     | Routes in `src/app/router.tsx` render `PlaceholderFeaturePage`.                                         | Milestone 4       | Replaced in Milestone 4 (real-time notifications, floating + full-page AI assistant, settings).                                                    |
| Marathi (`mr`) locale & native-speaker translation review | `en` and `hi` locales exist; `validation.*` keys currently fall back to English in non-English locales. | Milestone 4       | Full `en`/`mr`/`hi` coverage (including validation, `Intl` dates/numbers, and review flags for machine-drafted translations) lands in Milestone 4. |
