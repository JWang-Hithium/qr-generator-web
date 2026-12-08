# QR Generator Web

A browser-based CSV to printable QR code PDF app built with React, TypeScript,
Vite, Tailwind CSS, and shadcn/ui.

## Requirements

- Node.js 26.13.1 (also specified in `.nvmrc`)
- pnpm 12.21.0

## Install

```bash
pnpm install --frozen-lockfile
```

## Development

```bash
pnpm dev
```

## UI components

This project is configured with shadcn/ui. Add components from the shadcn
registry with:

```bash
pnpm dlx shadcn@latest add card
```

Components are added to `src/components/ui` and can be imported with the `@/`
alias. For example:

```tsx
import { Button } from "@/components/ui/button"

<Button>Get started</Button>
```

The starter app uses the shadcn/ui Button component. Components are part of the
project source and can be customized as needed.

## Production

```bash
pnpm build
pnpm preview
```

## GitHub Pages deployment

The GitHub Actions workflow builds and tests pull requests to `main`, and
deploys successful pushes to `main` to GitHub Pages. To enable deployment, set
the repository's **Settings → Pages → Build and deployment → Source** to
**GitHub Actions**. You can also run the workflow manually from the Actions tab
while on `main`.

The production build automatically uses the repository-name base path on
GitHub Actions, so project Pages assets and the example CSV resolve under the
repository URL.

## Validation

```bash
pnpm test
pnpm lint
pnpm build
```

Run tests in watch mode during development with `pnpm test:watch`.
