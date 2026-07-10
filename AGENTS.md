# Repository Guidelines

## Project Structure

This is a pnpm/Turborepo monorepo. The primary product is the Next.js app in `apps/client/src/`; the secondary documentation app is `apps/docs/`. Shared packages live in `packages/`, including `packages/ui`, `packages/eslint-config`, and `packages/typescript-config`.

Within the client app, routes are under `src/app/` (including workspace routes in `src/app/[workspaceSlug]/`), shared components are in `src/components/`, UI primitives are in `src/components/ui/`, and shared hooks/utilities/data live in `src/hooks/`, `src/lib/`, `src/data/`, and `src/navigation/`. Keep route-specific components in that route’s `_components/` directory. Theme presets and global styles are in `src/styles/` and `src/app/globals.css`.

## Development Commands

Run from the repository root:

```bash
pnpm install                         # Install workspace dependencies
pnpm dev                             # Start all persistent dev tasks
pnpm --filter @repo/client dev       # Start only the client app
pnpm build                           # Build all packages and apps through Turbo
pnpm lint                            # Run workspace lint tasks
pnpm check-types                     # Run TypeScript checks
pnpm format                          # Format tracked TS, TSX, and Markdown files
```

For focused validation, use `pnpm --filter @repo/client lint`, `check-types`, or `build`. There is currently no automated test command; validate UI changes with the client checks and relevant manual flows.

## Coding Style and Naming

Use TypeScript strict mode, two-space indentation, double quotes, semicolons, organized imports, and a 120-character line width. Biome enforces client formatting and lint rules. Use the `@/*` alias for imports. Name React components in PascalCase, hooks with `use-` names, and route files with Next.js conventions such as `page.tsx`, `layout.tsx`, and `loading.tsx`. Keep pages server-rendered by default and isolate browser interaction in Client Components. Reuse local shadcn primitives and semantic theme tokens before adding new styles or dependencies.

## Commits and Pull Requests

Use concise Conventional Commit prefixes such as `feat:`, `fix:`, `refactor:`, `docs:`, and `chore:`; recent history follows this style. Keep commits focused. Pull requests should explain the change and its scope, link related issues when applicable, and include screenshots for new or materially changed UI. Include mobile and dark-theme states when they are relevant, and call out any new reusable pattern, dependency, or known validation limitation.
