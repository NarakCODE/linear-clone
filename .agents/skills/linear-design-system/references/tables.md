# Table Patterns

Use this file for list, issue, task, client, project, and other data-heavy screens. The longer project reference is `docs/table-design-system.md`.

## Current implementation

The active primitives live in `components/ui/table.tsx` and are imported from `@/components/ui/table`. The historical project doc may mention `src/components/ui/table.tsx`; translate that path. The implementation currently provides:

- `Table`: `relative w-full overflow-auto` wrapper and `w-full caption-bottom text-sm` table.
- `TableHeader`: row bottom border.
- `TableBody`: removes the last row border.
- `TableRow`: border, transition, `hover:bg-muted/50`, and selected `data-[state=selected]:bg-muted`.
- `TableHead`: `h-12 px-4`, left-aligned medium text, muted foreground, and checkbox-aware right padding.
- `TableCell`: `py-2 px-4`, vertical alignment, and checkbox-aware right padding.

The current table primitives do not emit `data-slot` attributes. The historical project doc's `**:data-[slot=...]` selectors therefore do not match this implementation automatically. Before using those selectors, either add the hook as an intentional design-system change and inspect its consumers, or use direct `className` overrides on the current table sections and cells.

## Standard composition

Use a framed container for most tables:

```tsx
<div className="overflow-hidden rounded-lg border bg-card">
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>Name</TableHead>
        <TableHead>Status</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>{rows}</TableBody>
  </Table>
</div>
```

For a table that owns its vertical scroll, use a flex column with `min-h-0`, `overflow-auto`, and a sticky header. If an outer wrapper owns horizontal scrolling, the historical doc suggests suppressing the inner table wrapper with `**:data-[slot=table-container]:overflow-visible`; apply that only after confirming the current primitive exposes the referenced data slot.

## Density and bulk styling

When the current primitive exposes matching `data-slot` attributes, use descendant selectors to change a whole table without repeating cell classes:

```tsx
<Table className="**:data-[slot='table-head']:px-4 **:data-[slot='table-cell']:px-4">
  <TableHeader className="border-t **:data-[slot='table-head']:h-11 **:data-[slot='table-head']:font-medium">
    ...
  </TableHeader>
  <TableBody className="**:data-[slot='table-row']:border-border/50 **:data-[slot='table-cell']:py-3">
    ...
  </TableBody>
</Table>
```

Use `px-4` or `px-5` for roomier columns, `py-3` or `py-4` for roomier rows, and `w-10` for checkbox columns. Disable row hover for static summaries with `**:data-[slot='table-row']:hover:bg-transparent`.

## Cell conventions

- Put a primary label in `font-medium text-foreground text-sm` and supporting text in `text-muted-foreground text-xs`.
- Use `tabular-nums` for counts, dates, percentages, and other aligned numeric values.
- Use compact badges such as `rounded-sm px-1.5 py-0.5` for statuses when that matches the surrounding feature.
- Keep avatar cells `inline-flex min-w-0 items-center gap-2`; use `size-5 shrink-0` for dense rows and `truncate` for names.
- Pair header labels with an icon in `inline-flex items-center gap-1.5`; default icon size is `size-4`.
- Keep checkbox columns narrow and give every checkbox an explicit accessible label.

## States and supporting UI

- Selected rows use the primitive's `data-[state=selected]` state.
- Empty tables should render a `TableRow` with a `TableCell` spanning all columns and `h-24 text-center`, or a centered standalone message when the table is not mounted.
- Use a sticky bottom action bar for selected rows: `border-t bg-secondary px-4 py-2` with the selection count and actions.
- Use a small sticky summary footer for aggregate counts: `border-t bg-muted/30 px-5 py-2 text-muted-foreground text-xs`.
- Keep long tables usable on small screens with horizontal scrolling and a thin scrollbar pattern from the project doc when needed.
