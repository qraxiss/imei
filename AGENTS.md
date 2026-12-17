# AGENTS.md

Guidance for coding agents working in this repository.

> **Public repository.** Open-source reverse engineering of IMEI for educational
> and research use only. Read *Purpose* and *Scope boundaries* before coding.

## Status

**Early scaffold.** The repo currently contains only a Node + TypeScript
toolchain and a placeholder entry point (`src/index.ts`). There is no
application logic and no tests yet. Nothing here is a finished deliverable.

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

Out of scope — do **not** implement, and push back if asked:

- Cloning, spoofing, or rewriting a device's IMEI
- Bypassing carrier blacklists, theft-deterrence registries, or regional
  restrictions
- Circumventing device locks, activation locks, or DRM
- Any use against a network or device without authorization

IMEI spoofing and cloning are illegal in many jurisdictions. The "educational
purposes only" framing is a constraint on the code, not a disclaimer to paste on
top of whatever is requested.

## Domain details — to be filled in

Confirmed: the project concerns IMEI. Still **not yet specified** by the owner:

- Which deliverable comes first (validator, parser, CLI, TAC data loader,
  algorithm write-up, or a bit of each)?
- Where does reference data come from (bundled TAC list, a public API, none)?
- Is there a schema, spec, or fixture format to match?

Ask before inventing a specification, sample dataset, or external API contract.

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
