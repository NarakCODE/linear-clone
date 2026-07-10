# Foundations and Primitives

Use this file when building a page, card, form, navigation surface, modal, or general component.

## Source of truth

- `components.json` configures shadcn-style components with Tailwind CSS 4, CSS variables, the `@/components/ui` alias, and Lucide as the default icon library.
- `app/globals.css` owns the active theme. `styles/globals.css` is not the active import for the current App Router entrypoint.
- `components/ui/` contains the current primitives. Use the implementation in those files when it differs from older docs or generated examples.
- `lib/utils.ts` exports `cn`, the standard helper for merging conditional class names.

## Semantic palette

Use semantic classes instead of raw color values:

| Purpose | Classes |
|---|---|
| Page and body | `bg-background`, `text-foreground` |
| Elevated surfaces | `bg-card text-card-foreground`, `bg-popover text-popover-foreground` |
| Primary action | `bg-primary text-primary-foreground`, `hover:bg-primary/90` |
| Secondary or quiet action | `bg-secondary text-secondary-foreground`, `bg-muted`, `bg-accent` |
| Supporting copy | `text-muted-foreground` |
| Boundaries and controls | `border-border`, `border-input`, `ring-ring` |
| Destructive state | `bg-destructive`, `text-destructive`, `border-destructive` |
| Sidebar | `bg-sidebar`, `text-sidebar-foreground`, `border-sidebar-border` |

The theme includes light and dark values for these roles plus `chart-1` through `chart-5`. The brand primary is a saturated blue, the base radius is `0.75rem`, and the derived radius utilities are `rounded-sm`, `rounded-md`, `rounded-lg`, and `rounded-xl`. Use `--shadow-workstream` only for the existing workstream surface pattern.

## Primitive defaults

Start from these files and override only what the surface needs:

| Need | Primitive | Current baseline |
|---|---|---|
| Action | `components/ui/button.tsx` | Default buttons are `h-9`, rounded, medium-weight, and support `default`, `outline`, `secondary`, `ghost`, `link`, and `destructive` variants. |
| Text entry | `components/ui/input.tsx` | `h-9 w-full rounded-md border bg-transparent px-3`; preserve placeholder, focus-ring, and invalid states. |
| Surface | `components/ui/card.tsx` | `rounded-lg border bg-card`; use `CardHeader`, `CardContent`, and `CardFooter` before inventing a card shell. |
| Status | `components/ui/badge.tsx` | Use semantic variants and compact sizing; reserve custom color classes for domain statuses already established nearby. |
| Choice | `components/ui/select.tsx`, `radio-group.tsx`, `checkbox.tsx`, `switch.tsx` | Reuse the primitive's focus and disabled behavior. |
| Overlay | `components/ui/dialog.tsx`, `popover.tsx`, `dropdown-menu.tsx`, `tooltip.tsx` | Keep the provided portal, layering, animation, and keyboard behavior. |
| Navigation | `components/ui/sidebar.tsx`, `tabs.tsx`, `breadcrumb.tsx` where available | Preserve the existing responsive shell and active-state treatment. |

## Layout patterns

- App-level pages generally render `SidebarProvider`, `AppSidebar`, and `SidebarInset`; feature content owns the page header and body inside the inset.
- Existing feature headers use a compact `SidebarTrigger` and a bottom border such as `border-b border-border/40`. Match the surrounding page rather than adding a second global header.
- Prefer `flex min-h-0 flex-1 flex-col` for full-height panels that contain a scrollable region. Put `overflow-auto` on the intended scrolling child, not on every ancestor.
- Use `gap-2`/`gap-3` for compact controls and `space-y-4` for table-and-toolbar stacks unless the neighboring feature establishes a different rhythm.
- Use `text-sm` for most application copy, `text-xs` for metadata, and `font-medium` for labels, table headings, and compact emphasis. Avoid adding display typography to dense product screens without a clear hierarchy need.

## Icons and states

- Use `lucide-react` for new icons because it is the configured default. Most control icons should be `size-4`; smaller metadata icons can be `size-3` or `size-3.5`.
- Keep icon-only buttons at an existing button icon size and provide an accessible `aria-label` or tooltip.
- Preserve `focus-visible`, `disabled`, `aria-invalid`, selected, and open states from the primitive. Do not replace them with color-only cues.
