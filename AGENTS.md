# AGENTS.md

Guidance for coding agents working in this repository.

## Status

**Early scaffold.** The repo currently contains only a Node + TypeScript
toolchain and a placeholder entry point (`src/index.ts`). There is no
application logic, no tests, and no persistence layer yet.

## Domain — UNCONFIRMED

The repository is named `imei`, which most likely refers to IMEI (International
Mobile Equipment Identity) device identifiers. **This has not been confirmed by
the owner and must not be assumed.** Before writing any domain logic, ask the
owner:

- What is this project supposed to do (validation, TAC lookup, device tracking,
  API client, CLI)?
- Where does input data come from (files, HTTP API, database)?
- Is there a schema or spec the implementation must match?

Do not invent a specification, sample dataset, or external API contract to fill
the gap.

## Toolchain (confirmed)

| Tool       | Version  |
| ---------- | -------- |
| Node.js    | v22.22.1 |
| npm        | 10.9.4   |
| TypeScript | 7.0.2    |
| tsx        | 4.23.16  |

- ESM only (`"type": "module"` in `package.json`). Use `.js` extensions in
  relative imports (NodeNext resolution).
- Dependencies live in `devDependencies` only — there are no runtime
  dependencies yet. Adding one is a decision worth surfacing to the owner.

## Commands

```bash
npm run dev        # tsx watch src/index.ts
npm run build      # tsc -> dist/
npm start          # node dist/index.js
npm run typecheck  # tsc --noEmit
```

There is no test runner configured. If tests are needed, propose a choice
(e.g. `node --test` with tsx) before adding dependencies.

## Layout

```
src/index.ts     # entry point (placeholder)
tsconfig.json    # strict, ES2022, NodeNext, src -> dist
package.json     # scripts + devDependencies
dist/            # build output — gitignored, never edit by hand
```

## Conventions

- `strict` is on, plus `noUncheckedIndexedAccess` and `noImplicitOverride`.
  Do not weaken these flags to make code compile; fix the code.
- Keep `rootDir` at `src/` — all TypeScript sources belong under `src/`.
- Compiler settings live in `tsconfig.json`; the `"types"` array is explicitly
  set to `["node"]` because TypeScript 7 does not auto-include `@types/node`.
  Don't remove it.
- No `console.log` noise in committed code beyond the entry point's own output.

## Git

- Branch: `main`. History starts with two scaffold commits.
- No remote is configured yet.
- Commit messages follow Conventional Commits (`chore:`, `fix:`, `feat:`).
- `node_modules/`, `dist/`, `.env`, and logs are gitignored — keep secrets out
  of the repo.

## Notes for agents

- Prefer running `npm run typecheck` after edits; `npm run build` also works but
  writes to `dist/`.
- Because the project is a blank slate, favor asking over guessing. Placeholder
  code should be labelled as placeholder.
