# Nova Bank Execution State

## Current stage

**Stage 1 — Shared UI foundation and runtime gate**

Each stage must end with a named page/flow for user testing. The next stage starts only after the current gate is accepted.

## Product rules

- Continue from the current repository state; do not rebuild from zero.
- Follow the UX/design documents in `docs`, especially the migration plan, design system, page-by-page specification, and implementation plan.
- Preserve backend contracts and authentication architecture.
- Never invent financial data or unsupported capabilities.
- Use Persian RTL, Vazirmatn, Iran-market terminology, and explicit unavailable states.

## Stage 1 scope

- Shared glass background haze stays behind page content and never blocks interaction.
- Shared safe-area spacing and bottom-content padding.
- Consistent header/back-button behavior.
- Bottom navigation exposes only Home, AI, and Credit.
- Shared visual language for Home, AI, Credit, Goals/Budgets, Notifications, Analytics, and forms.

## Stage 1 user-test gate

Test these routes manually in Expo Web or the native target:

1. `/home`
2. `/ai`
3. `/credit`
4. `/goals`
5. `/notifications`
6. `/analytics`
7. `/goals/new`
8. `/budgets/new`

Acceptance: content is visible, all controls are interactive, the haze is behind content, scrolling reaches the final content above the tab bar, RTL is readable, and back navigation works on secondary screens.

## Next stage

**Stage 2 — Notifications and custom alerts vertical slice**

The first feature slice will cover real notifications, preferences, custom-alert creation/editing behavior, persistence, loading/error/empty states, and user acceptance.
