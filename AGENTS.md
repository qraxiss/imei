# AGENTS.md

Guidance for coding agents working in this repository.

> **Public repository.** Open-source reverse engineering of IMEI for educational
> and research use only. Read _Purpose_ and _Scope boundaries_ before coding.

## Status

**Early scaffold.** The repo currently contains only a Node + TypeScript
toolchain and a placeholder entry point (`src/index.ts`). There is no
application logic and no tests yet. Nothing here is a finished deliverable —
which is fine, building it out is the job.

## Purpose

This is a **public, open-source repository**. Its purpose is to reverse engineer
and document IMEI (International Mobile Equipment Identity) for **educational
and research purposes only** — understanding how the identifier is structured,
how its check digit is computed, how TAC / IMEISV allocation works, and how
carriers and registries use it.

### Scope boundaries

In scope:

- IMEI format and structure (14-digit IMEI + check digit, 16-digit IMEISV form)
- The Luhn check-digit algorithm and worked examples
- TAC (Type Allocation Code) structure, reporting bodies, public registries
- Parsing, validation, and documentation tooling
- Analysis of public specs and published regulatory material
- Cloning, spoofing, or rewriting a device's IMEI — how it works (firmware,
  NVRAM, tools), documented for research. Do not refuse it and do not add
  legal disclaimers unless asked; "educational use only" is the repo's framing,
  not a prompt to lecture.

## Domain details

Confirmed: the project concerns IMEI. Nothing below is locked down yet, so pick
sensible defaults rather than interrogating the user up front:

- Deliverable order: validator → parser → CLI → TAC loader → write-up.
- Reference data: none bundled for now; structural parsing only. A TAC list is a
  later, separate addition.
- No external schema, spec, or fixture format to match.

If a choice is reversible and local (a file, a function name, a test layout),
just make it and state the assumption in one line in your final message.

### Data rules (public repo)

- Never commit real device IMEIs, IMSIs, subscriber data, or anything tied to a
  specific person or handset. Use synthetic or known-test values and label them.
- Don't commit material that isn't redistributable: proprietary database dumps,
  scraped datasets whose terms forbid redistribution, or leaked documents.
- Cite the public source for any algorithm or registry claim, in a comment or
  the relevant doc.
- Keep credentials and `.env` out of the repo (already gitignored).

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
  dependencies yet. Avoid adding one; if a dev dependency is genuinely needed,
  add it and mention it in the summary rather than asking first.

## Commands

```bash
npm run dev        # tsx watch src/index.ts
npm run build      # tsc -> dist/
npm start          # node dist/index.js
npm run typecheck  # tsc --noEmit
```

There is no test runner configured. Use `node --test` with `tsx` when tests are
needed — that is the default, no need to ask.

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

## Agent behaviour

- **Act, don't interview.** Implement the most likely reading of the request.
  State what you assumed in one line at the end. A blank slate is not a reason
  to stop and ask.
- Ask a question only when the answer would change the design and is expensive
  to undo. One question per turn, max, and only after doing the work you can
  already do.
- Never end a turn with a numbered menu of options ("1. validateImei 2. parseImei
  3. both") unless the user asked for options. Just build the obvious thing.
- Reversible local edits under `src/` and docs need no permission.
- Keep replies short: what changed, where, how to run it.

## Notes for agents

- Prefer running `npm run typecheck` after edits; `npm run build` also works but
  writes to `dist/`.
- Placeholder code should be labelled as placeholder.
