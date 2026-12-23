# BaseHarbor

![BaseHarbor hero](assets/hero.png)

**Your backend, safe in harbor — tables, a real local SQL lab, auth, storage, realtime and policy testing, simulated honestly offline.**

Free forever (MIT) · No account · No build step · No tracking · Your data stays in your browser.

![BaseHarbor logo](assets/logo.png)

## Quick start

1. Download or clone this repository.
2. Open `index.html` in any modern browser — double-clicking the file is enough.
3. Start working; everything is saved automatically to `localStorage`.
4. Use **Export JSON** for backups or to move a project to another machine, and **Import** to load it back.

Optional local server (nicer URLs, same app):

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Features

- Table editor: create/drop tables, insert/duplicate/delete rows, click-to-edit typed cells, search and sorting
- **SQL lab**: a real local SQL engine — `SELECT [DISTINCT] … JOIN … ON … WHERE a AND/OR b, IN, IS NULL, LIKE … GROUP BY` with `count/sum/avg/min/max`, `ORDER BY … LIMIT/OFFSET`, multi-row `INSERT`, multi-column `UPDATE`, `CREATE/DROP TABLE`, `ALTER ADD COLUMN`, and `UPDATE`/`DELETE` that **refuse to run without WHERE** (safety rule), with history, examples and an explain plan that uses your indexes
- **Engine tab**: REST simulator (`/rest/v1/<table>?stock=gt.10&select=…` with real status codes), **RLS enforcement** on REST/API/SQL, cross-tab presence + realtime (BroadcastChannel), SVG entity diagram, unique/not-null/foreign-key constraints with validation, atomic SQL scripts (rollback on error), saved queries, deterministic data generator, real bytes for small storage files
- **Schema studio**: inferred column types, primary keys, `*_id` relationship inference, add-column, index create/drop, and **schema.sql export** (DDL + row-level-security statements)
- **Policy tester**: table × action × role decision with deny-by-default explanation, on top of the policy builder
- **Ops center**: health checks (duplicate keys, empty tables, policy coverage, unconfirmed users, backups), local backup snapshots with restore, audit-log CSV export
- Edge-function **templates** (hello / count-rows / validate-email) invoked locally — no arbitrary code execution, by design
- Scheduled jobs that run while the page is open, CSV import (duplicate-key safe) and export
- Auth simulator (passwords length-checked, never stored), storage buckets (metadata only), realtime event stream, API explorer that really queries local data
- Hardened import (2 MB cap, schema validation, prototype-pollution stripping), CSP meta, keyboard shortcuts, responsive + accessible UI

## Keyboard shortcuts

`1–9` switch section (7 = SQL lab, 8 = Schema, 9 = Ops) · `/` search · `n` new row/user/file · `Ctrl/⌘ Enter` run SQL

## Architecture

One self-contained `index.html`: inline CSS + vanilla JS, a single `state` object persisted to `localStorage` (`baseharbor.v1`), a tiny event emitter for the realtime view, and a hand-written SQL parser/executor for the safe subset documented in the SQL lab. No dependencies, no network calls, no credentials leave the browser.

```
.
├── index.html                  # the entire application (HTML + CSS + JS)
├── assets/hero.png             # original hero artwork (1600×900)
├── assets/logo.png             # original logo (512×512)
├── assets/logo.svg             # original vector logo
├── assets/social-preview.png   # social preview (1280×640)
├── docs/PARITY_AND_LIMITS.md   # honest capability comparison
├── tests/test.mjs              # Node test suite (no dependencies)
├── LICENSE                     # MIT
└── README.md
```

All artwork in `assets/` is original and generated for this project; it does not copy any existing product's branding.

## Security & privacy

- No network calls, no analytics, no accounts, no tracking.
- Data lives only in your browser's `localStorage` for this file/origin — clearing site data deletes it, so export JSON backups for anything important.
- Imports are size-capped and schema-validated; prototype-pollution keys are stripped.
- A Content-Security-Policy meta restricts the page to itself; user text is HTML-escaped before rendering.
- Never enter real passwords or secrets into a local simulator.

## Honest limits (parity)

This is an original, independent implementation of a well-known tool *category*.
It deliberately does **not** copy any existing product's name, branding, assets or code,
and it does not claim feature parity with hosted/commercial platforms.
The full comparison lives in [docs/PARITY_AND_LIMITS.md](docs/PARITY_AND_LIMITS.md). Summary:

| Capability area | Status here |
|---|---|
| Hosted Postgres / SQL database | Not included — tables are JSON records in localStorage; the SQL lab executes a documented safe subset locally, it is not Postgres. |
| Real authentication (hashing, email, OAuth) | Simulated only. Passwords are never stored; never enter real credentials. |
| Object storage with CDN | Small files (≤700 KB) keep their real bytes locally with preview/download; larger files are metadata only. No CDN, URLs are simulated (`harbor://…`). |
| Realtime over WebSockets | Real cross-tab sync in the same browser (BroadcastChannel presence + events); other devices still need a server. |
| Row-level security enforcement | Enforced locally on REST, API explorer and SQL lab (deny-by-default, role from session); the Tables grid is the labelled local “service role”. Server enforcement still needs a server. |
| REST/GraphQL API, SDKs, migrations | A local REST simulator executes `/rest/v1/<table>` queries with filters/status codes/RLS; no network endpoint exists. DDL export is real. |
| Backups & jobs | Local snapshots and in-page timers only — they stop when the tab closes. |

Where this tool goes further than a plain clone: it is free, offline, account-free,
single-file, and adds the Pro tools listed above (audits, exports, safety rules)
that hosted tools often gate behind plans or servers — within the honest limits stated.

## Testing

```bash
node tests/test.mjs
```

The suite checks file integrity, image assets and dimensions, self-containment
(no external scripts/styles), persistence, import/export, the Pro feature surface,
accessibility hooks, and scans for secrets/personal data. No dependencies.

## Roadmap

- Optional self-hosted Postgres adapter (bring your own server)
- Subqueries and window functions in the local SQL engine
- Larger file bytes via the File System Access API / IndexedDB
- Migration diff generator between two snapshots

## Contributing

Issues and pull requests are welcome. Keep the core promise: one file, free,
offline, no tracking, honest limits. New features should ship with a test in
`tests/test.mjs` and a parity note if they change what the tool claims.

## License

MIT — free to use, copy, modify and distribute. See [LICENSE](LICENSE).

## Engine upgrade (v3)

Verified in a real headless browser (desktop + mobile, console clean):
GROUP BY aggregates, AND/OR/IN/parenthesised WHERE, RLS denial for the public
role on REST/SQL/scripts, REST 200/403 responses, constraints validation and
row generation all execute against the real local data. Fixes: CSV/SQL
downloads now carry the right MIME type; SQL string values may contain commas.

Honest limits stay: this is not Postgres, auth is simulated (never enter real
credentials), and cross-tab realtime only reaches tabs of the same browser.