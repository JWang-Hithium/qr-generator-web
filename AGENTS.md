# Agent Development Guidelines

## Preferred tools

Use the development tools preinstalled in this dev container:

- **fd**: Use for fast file discovery. Prefer `fd` over `find` when locating files or directories.
  - Example: `fd -e ts`
  - Example: `fd 'pattern' src`
- **Playwright**: Use for browser and end-to-end testing. Chromium is installed in
  `/ms-playwright`; do not install it again unless dependencies are missing.
  - Prefer a focused Playwright test or script over manual browser validation.
  - Use `pnpm dlx playwright@1.65.2 test` to match the browser version installed in the dev container.
- **Vitest**: Prefer focused existing tests for unit and component behavior.
  - Add tests alongside features and retain relevant tests; update them when behavior changes instead of removing them.
  - Run the full suite with `pnpm test` or a focused test with `pnpm exec vitest run <test-file>`.
- **GitHub CLI**: Use `gh` for GitHub issues, pull requests, repositories, and workflow runs.
- **pnpm**: Prefer pnpm for dependency management and package scripts.
  - Use `pnpm install` instead of npm or Yarn to install dependencies.
  - Use `pnpm add` and `pnpm remove` for direct dependency changes.
  - Use `pnpm dlx` instead of `npx` for package executables unless a repository
    requires another runner.
  - Use `pnpm dev`, `pnpm build`, and `pnpm lint` for repository scripts.
- **shadcn/ui**: Prefer adding UI from the shadcn registry over introducing another component library.
  - Add components with `pnpm dlx shadcn@latest add <component>`.
  - Import components from `@/components/ui/<component>` and use the `@/` alias.
  - Treat generated components as project source: review and customize them when needed.
  - Use Tailwind CSS utility classes and the shared `cn` helper from `@/lib/utils` for class names.

## Development workflow

1. Inspect the relevant files before editing.
2. Make the smallest complete change that satisfies the task.
3. Keep behavior easy to verify: prefer clear inputs and outputs, deterministic logic, and isolate external side effects at boundaries.
4. Reuse existing project patterns, tests, and scripts.
5. Run focused tests or checks first; escalate to the full suite when the change warrants it.
6. Report the exact validation performed, results, and any limitations.

## Testing and validation

- Discover test and lint commands from the package manifest before running them.
- For behavior changes, add or update focused Vitest tests alongside the feature. Retain relevant tests; do not remove or weaken them just to make a change pass.
- Test observable behavior and meaningful edge cases rather than implementation details. For UI tests, prefer accessible queries by role and name.
- Verify the exact requirement, including expected results, error states, and boundaries; do not rely on a build or a loosely related check as a substitute.
- Run a focused test with `pnpm exec vitest run <test-file>`, then run `pnpm test` when broader regression coverage is appropriate.
- Run `pnpm lint` and `pnpm build` for code changes when applicable.
- For browser-visible flows, use a focused Playwright check when practical; keep end-to-end checks complementary to unit and component tests.
