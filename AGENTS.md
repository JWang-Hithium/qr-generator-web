# Agent Development Guidelines

## Application purpose

This application lets a user upload a formatted CSV file, reads its entries in
the browser, and generates a printable PDF containing QR codes for the entries.
The PDF layout and CSV-to-PDF behavior must match [data/main.py](data/main.py),
which is the reference implementation for PDF formatting.

The web app accepts CSV files only; do not add Excel support. Its upload format
is a simple, headerless list with exactly one integer per row. Ignore blank
lines, trim surrounding whitespace, and support UTF-8 BOM files. Do not require
the multi-column headers used by [data/ID.csv](data/ID.csv), which is an example
of the Python reference format rather than the web app's upload format. Use
[public/example.csv](public/example.csv) as the web app upload example.

The Python reference at [data/main.py](data/main.py) supports Chinese column
aliases and multi-column input, but neither is supported by the web app. The UI
offers a category selector for Ground and Quad, which are implemented. Box and
Shelf are not offered until their generation is implemented.

The following formats document the Python reference behavior; Box and Shelf
remain for future implementation:

- Ground code: 60 mm x 60 mm pages, one QR code per page, and the code printed
  near the bottom of the label.
- Box code: 120 mm x 45 mm pages, with two QR codes containing `<code>1` and
  `<code>3`; the code is printed between them.
- Shelf code: 150 mm x 45 mm pages, with QR codes containing `<code>4` and
  `<code>2`; the code is printed between them.
- Quadruple code: 100 mm x 100 mm pages, with QR codes containing `<code>1`,
  `<code>4`, `<code>2`, and `<code>3`. Place suffix `1` at the upper-left
  rotated 0 degrees, suffix `4` at the upper-right rotated 270 degrees,
  suffix `2` at the lower-left rotated 90 degrees, and suffix `3` at the
  lower-right rotated 180 degrees.

Preserve the reference's black QR codes on white labels, 36 mm QR-code size,
center crosshair lines, and page-per-code layout. Ground, Box, and Shelf labels
have an outer border; Quad labels do not. Ground codes must have at most nine
characters. Ground-code values longer than nine digits are skipped and
reported; preserve their exact integer values when parsing so they are never
rounded.

Keep PDF generation deterministic and test observable behavior, especially CSV
validation, category QR contents and suffixes, page dimensions, rotations, and
printable page layout. The Python script is a formatting reference, not a server
dependency for the web app.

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

## Modularity and agent context

- Prefer small, cohesive modules with clear boundaries and responsibilities.
- Split features into separate files and directories when doing so improves
  readability or limits unrelated context during changes.
- Keep CSV parsing, PDF generation, UI components, and shared types in distinct
  modules unless a small, local implementation is clearly sufficient.
- Follow existing project naming and directory conventions. Export public
  behavior through focused modules rather than large, monolithic files.
- Avoid adding unnecessary indirection for trivial code; prefer a few small,
  self-contained files over oversized modules that mix unrelated concerns.
- Tests should be colocated with or clearly organized around the feature they
  cover, so an agent can validate a change without loading the entire project.

## Testing and validation

- Discover test and lint commands from the package manifest before running them.
- For behavior changes, add or update focused Vitest tests alongside the feature. Retain relevant tests; do not remove or weaken them just to make a change pass.
- Test observable behavior and meaningful edge cases rather than implementation details. For UI tests, prefer accessible queries by role and name.
- Verify the exact requirement, including expected results, error states, and boundaries; do not rely on a build or a loosely related check as a substitute.
- Run a focused test with `pnpm exec vitest run <test-file>`, then run `pnpm test` when broader regression coverage is appropriate.
- Run `pnpm lint` and `pnpm build` for code changes when applicable.
- For browser-visible flows, use a focused Playwright check when practical; keep end-to-end checks complementary to unit and component tests.
