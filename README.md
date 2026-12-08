# node-template

A Node.js template built with React, TypeScript, Vite, Tailwind CSS, and shadcn/ui.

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

## Validation

```bash
pnpm test
pnpm lint
pnpm build
```

Run tests in watch mode during development with `pnpm test:watch`.
