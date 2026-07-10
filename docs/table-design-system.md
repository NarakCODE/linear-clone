# Table Design System

## Base Components

All table primitives live in `src/components/ui/table.tsx`. They use `data-slot` attributes enabling bulk styling via Tailwind's `**` descendant selector.

| Component | Data Slot | Default Styles |
|---|---|---|
| `Table` | `table-container` (wrapper div), `table` (table) | `w-full caption-bottom text-sm`, wrapper: `relative w-full overflow-x-auto` |
| `TableHeader` | `table-header` | `[&_tr]:border-b` |
| `TableBody` | `table-body` | `[&_tr:last-child]:border-0` |
| `TableRow` | `table-row` | `border-b hover:bg-muted/50 data-[state=selected]:bg-muted` |
| `TableHead` | `table-head` | `h-10 px-2 font-medium whitespace-nowrap text-foreground` |
| `TableCell` | `table-cell` | `p-2 align-middle whitespace-nowrap` |
| `TableFooter` | `table-footer` | `border-t bg-muted/50 font-medium` |
| `TableCaption` | `table-caption` | `mt-4 text-sm text-muted-foreground` |

```tsx
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow, TableFooter, TableCaption,
} from "@/components/ui/table";
```

---

## Container Patterns

### Card Frame

The standard table container is a card-like wrapper with border and rounded corners:

```tsx
<div className="overflow-hidden rounded-lg border bg-card">
  <Table>
    ...
  </Table>
</div>
```

### Card Frame with Ring (borderless card)

```tsx
<div className="flex flex-col overflow-auto rounded-xl bg-card ring-1 ring-foreground/5 dark:ring-foreground/10">
  <Table>
    ...
  </Table>
</div>
```

### Inside a Card Component

When the table shares a card with a header:

```tsx
<Card>
  <CardHeader>...</CardHeader>
  <CardContent className="px-0">
    <div className="overflow-hidden rounded-md border">
      <Table>
        ...
      </Table>
    </div>
  </CardContent>
</Card>
```

### Inside a Collapsible

```tsx
<Collapsible className="rounded-xl border bg-card">
  <CollapsibleTrigger>...</CollapsibleTrigger>
  <CollapsibleContent>
    <Table>
      ...
    </Table>
  </CollapsibleContent>
</Collapsible>
```

---

## Bulk Styling (`**` Descendant Selectors)

The project's primary styling pattern applies padding and typography via descendant selectors on the `<Table>` or container elements:

```tsx
<Table className="**:data-[slot='table-cell']:px-4 **:data-[slot='table-head']:px-4">
<TableHeader className="border-t **:data-[slot='table-head']:h-11 **:data-[slot='table-head']:font-medium">
<TableBody className="**:data-[slot='table-row']:border-border/50 **:data-[slot='table-row']:hover:bg-transparent **:data-[slot='table-cell']:py-3">
```

### Common Descendant Classes

| Target | Typical Values |
|---|---|
| `**:data-[slot='table-head']:px-{n}` | `px-4`, `px-5` |
| `**:data-[slot='table-cell']:px-{n}` | `px-4`, `px-4.5`, `px-5` |
| `**:data-[slot='table-cell']:py-{n}` | `py-3`, `py-4` |
| `**:data-[slot='table-head']:h-{n}` | `h-10`, `h-11` |
| `**:data-[slot='table-head']:font-{weight}` | `font-medium`, `font-normal` |
| `**:data-[slot='table-head']:text-{color}` | `text-foreground`, `text-muted-foreground` |
| `**:data-[slot='table-row']:hover:bg-transparent` | Disable hover |

---

## Header Styles

### Default (muted background)

```tsx
<TableHeader className="bg-muted/50 [&_tr]:border-y">
```

### Frosted Glass (sticky)

```tsx
<TableHeader className="sticky top-0 z-10 bg-card/70 backdrop-blur-sm after:absolute after:inset-x-0 after:bottom-0 after:border-b after:border-border [&_tr]:border-y">
```

### Solid Muted (sticky)

```tsx
<TableHeader className="sticky top-0 z-10 bg-muted [&_tr]:border-y">
```

### Border-Only

```tsx
<TableHeader className="border-t **:data-[slot='table-head']:h-11 **:data-[slot='table-head']:font-medium">
```

### Header with Icons

Column headers should include an icon alongside the label:

```tsx
<TableHead className="font-medium">
  <span className="inline-flex items-center gap-1.5">
    <HugeiconsIcon icon={Task01Icon} className="size-4" />
    Task
  </span>
</TableHead>
```

---

## Row Styles

### Interactive (default hover)

```tsx
// Built into TableRow: hover:bg-muted/50
```

### Non-Interactive (no hover)

```tsx
<TableBody className="**:data-[slot='table-row']:hover:bg-transparent">
```

### Subtle Hover

```tsx
<TableBody className="**:data-[slot='table-row']:hover:bg-muted/20">
```

### Selected State

```tsx
// Built into TableRow: data-[state=selected]:bg-muted
```

---

## Cell Patterns

### Text Cell

```tsx
<TableCell>
  <div className="flex flex-col">
    <span className="font-medium text-foreground text-sm">{title}</span>
    <span className="text-muted-foreground text-xs">{subtitle}</span>
  </div>
</TableCell>
```

### Numeric Cell

```tsx
<TableCell className="font-medium tabular-nums">{value}</TableCell>
```

### Date Cell

```tsx
<TableCell>
  <span className="inline-flex items-center gap-1.5 text-muted-foreground text-sm tabular-nums">
    <HugeiconsIcon icon={Calendar01Icon} className="size-3" />
    {date}
  </span>
</TableCell>
```

### Badge Cell

```tsx
<TableCell>
  <Badge variant="secondary" className="rounded-sm px-1.5 py-0.5">
    {label}
  </Badge>
</TableCell>
```

### Progress Cell

```tsx
<TableCell>
  <div className="flex items-center gap-2">
    <Progress value={value} className="h-1.5 w-20" />
    <span className="text-muted-foreground text-xs tabular-nums">{value}%</span>
  </div>
</TableCell>
```

### Owner / Avatar Cell

```tsx
<TableCell>
  <div className="inline-flex min-w-0 items-center gap-2">
    <Avatar className="size-5 shrink-0">
      <AvatarFallback className="rounded-sm text-[10px]">
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
    <span className="truncate text-muted-foreground text-sm">{name}</span>
  </div>
</TableCell>
```

### Checkbox Column

```tsx
<TableHead className="w-10">
  <Checkbox aria-label="Select all" checked={allSelected} />
</TableHead>
...
<TableCell>
  <Checkbox aria-label={`Select ${name}`} checked={isSelected} />
</TableCell>
```

---

## Scrollbars

### Thin Custom Scrollbar

Use for horizontally-scrollable tables or vertically-scrollable views:

```tsx
<div className="scrollbar-thin overflow-x-auto
  [scrollbar-color:var(--border)_transparent]
  [&::-webkit-scrollbar-thumb]:rounded-full
  [&::-webkit-scrollbar-thumb]:bg-border
  [&::-webkit-scrollbar-track]:bg-transparent
  [&::-webkit-scrollbar]:h-1">
  <Table>
    ...
  </Table>
</div>
```

### Overriding Inner Container Scroll

When the outer `div` handles scrolling, suppress the `<Table>`'s inner `overflow-x-auto`:

```tsx
<Table className="**:data-[slot=table-container]:overflow-visible">
```

---

## Bulk Actions Bar

When rows are selected, display a sticky action toolbar between the table and the summary footer:

```tsx
{selectedIds.size > 0 && (
  <div className="sticky bottom-0 z-20 flex items-center gap-3 border-t border-border bg-secondary px-4 py-2">
    <span className="font-medium text-sm">{n} selected</span>
    <div className="ml-auto flex items-center gap-1">
      {/* Action dropdowns with HugeiconsIcon */}
      <Button variant="ghost" size="sm" onClick={clearSelection}>
        <HugeiconsIcon icon={Cancel01Icon} className="size-4" />
      </Button>
    </div>
  </div>
)}
```

---

## Summary Footer

A sticky footer below the table showing aggregate stats:

```tsx
<div className="sticky bottom-0 z-10 flex items-center gap-4 border-t bg-muted/30 px-5 py-2 text-muted-foreground text-xs">
  <span>{n} tasks</span>
  <span>{n} building</span>
  <span>{n} high priority</span>
</div>
```

---

## Empty State

```tsx
<TableBody>
  <TableRow>
    <TableCell colSpan={columnCount} className="h-24 text-center">
      No results.
    </TableCell>
  </TableRow>
</TableBody>
```

Or as a standalone message before the table:

```tsx
if (rows.length === 0) {
  return (
    <div className="flex flex-1 items-center justify-center">
      <p className="text-muted-foreground text-sm">No tasks found</p>
    </div>
  );
}
```

---

## Spacing Reference

| Area | Classes |
|---|---|
| Table + controls wrapper | `space-y-4` |
| Toolbar row | `flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between` |
| Header cell padding | `px-4` or `px-5` via descendant selector |
| Data cell padding | `px-4 py-3` or `px-5 py-4` via descendant selector |
| Header row height | `h-10` or `h-11` |
| First column narrow (checkbox) | `w-10` |
| Icon size in header | `size-4` |
| Icon size in cell | `size-3` or `size-3.5` |

---

## TableFooter & TableCaption

Both are defined and exported but **not used** anywhere in the project. Custom footer blocks (`div`) are preferred for batch action bars and summary statistics. Adapt these components only if a standard fenced footer is needed.

---

## Example: Complete Table

```tsx
<div className="scrollbar-thin flex min-h-0 flex-1 flex-col overflow-auto rounded-xl bg-card ring-1 ring-foreground/5 dark:ring-foreground/10
  [scrollbar-color:var(--border)_transparent]
  [&::-webkit-scrollbar-thumb]:rounded-full
  [&::-webkit-scrollbar-thumb]:bg-border
  [&::-webkit-scrollbar-track]:bg-transparent
  [&::-webkit-scrollbar]:h-1">
  <Table>
    <TableHeader className="sticky top-0 z-10 bg-card/70 backdrop-blur-sm after:absolute after:inset-x-0 after:bottom-0 after:border-b after:border-border [&_tr]:border-y">
      <TableRow>
        <TableHead className="w-10">
          <Checkbox aria-label="Select all" />
        </TableHead>
        <TableHead className="font-medium">
          <span className="inline-flex items-center gap-1.5">
            <HugeiconsIcon icon={Task01Icon} className="size-4" />
            Name
          </span>
        </TableHead>
        <TableHead className="font-medium">
          <span className="inline-flex items-center gap-1.5">
            <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4" />
            Status
          </span>
        </TableHead>
      </TableRow>
    </TableHeader>
    <TableBody className="**:data-[slot='table-row']:hover:bg-transparent">
      {rows.map((row) => (
        <TableRow key={row.id}>
          <TableCell>
            <Checkbox aria-label={`Select ${row.name}`} />
          </TableCell>
          <TableCell>
            <span className="font-medium text-foreground text-sm">{row.name}</span>
          </TableCell>
          <TableCell>
            <Badge variant="secondary" className="rounded-sm px-1.5 py-0.5">
              {row.status}
            </Badge>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>

  <div className="sticky bottom-0 z-10 flex items-center gap-4 border-t bg-muted/30 px-5 py-2 text-muted-foreground text-xs">
    <span>{rows.length} items</span>
  </div>
</div>
```
