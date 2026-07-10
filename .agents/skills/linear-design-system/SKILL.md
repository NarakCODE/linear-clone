---
name: linear-design-system
description: Implement, review, or refactor UI in the linear-clone checkout using its current Tailwind CSS 4 tokens, shadcn/Radix primitives, layout patterns, and table conventions. Use for pages and components under app/ and components/, visual polish, component composition, and UI consistency checks.
---

# Linear Design System

Use the repository's existing visual language when building or changing UI. Treat source files as the authority, and use the bundled references for the compact token and table rules.

## Workflow

1. Inspect the target route and nearby components before changing layout. Confirm the active app root, route owner, and existing composition pattern.
2. Read `components.json`, `app/globals.css`, and the relevant files in `components/ui/`. Read [foundations.md](references/foundations.md) for token and primitive guidance; read [tables.md](references/tables.md) for data-heavy screens.
3. Compose from existing primitives such as `Button`, `Input`, `Card`, `Dialog`, `Tabs`, `Table`, and sidebar components. Extend a primitive only when the existing API cannot express the required behavior.
4. Use semantic Tailwind classes (`bg-background`, `text-muted-foreground`, `border-border`, and similar) and `cn()` for conditional classes. Preserve light/dark behavior through CSS variables; do not introduce one-off hex colors or a second token system.
5. Match the surrounding density, radius, spacing, and interaction states. Keep responsive behavior and keyboard/focus states intact, especially for dialogs, menus, tabs, tables, and sidebar controls.
6. Verify the touched surface with the narrowest useful checks. Run the repository formatter for changed files when available, then run `pnpm run lint` or `pnpm run build` when the change warrants it. Report unrelated baseline failures separately.

## Guardrails

- Import UI primitives from `@/components/ui/*`; do not copy from the deleted or historical `src/` tree.
- Prefer the icon library configured in `components.json` (`lucide`). Preserve an existing specialized icon import when editing a component that already uses it rather than mixing libraries casually.
- Reuse route-level shells. The current app commonly composes `SidebarProvider` → `AppSidebar` → `SidebarInset`; do not add a second sidebar or competing page chrome inside a feature page.
- Keep table-specific bulk styling on the table or its sections. Use `data-slot` descendant selectors only when the current primitive actually emits those attributes; see [tables.md](references/tables.md).
- Treat `docs/table-design-system.md` as supplemental guidance. Its historical `src/components/ui` paths should be translated to the current `components/ui` paths, and the current implementation wins when the doc and source differ.
- Avoid broad token or primitive rewrites while implementing a page. If the request is specifically a design-system change, update the source token or primitive and inspect its consumers.

## Completion checklist

- The UI uses existing primitives and semantic tokens.
- The route keeps the established shell, responsive behavior, and visual density.
- Interactive controls have visible focus/disabled states and accessible labels where needed.
- No new hard-coded color palette, arbitrary shadow system, or duplicate primitive was introduced.
- The changed files pass the scoped validation that was run, with known unrelated failures called out.
