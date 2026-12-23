# BaseHarbor — parity and limits

BaseHarbor is an original, independent, local-first implementation inspired by a
well-known developer-tool category. It shares no name, branding, assets or code
with any existing product, and it is **not** affiliated with or endorsed by anyone.

A single static HTML file cannot honestly reproduce a hosted platform.
This document states exactly where the line is, so nobody is misled.

| Capability area | Status here |
|---|---|
| Hosted Postgres / SQL database | Not included — tables are JSON records in localStorage; the SQL preview is illustrative. |
| Real authentication (hashed passwords, email confirmation, OAuth, sessions) | Simulated only. Passwords are never stored; do not put real credentials in. |
| Object storage with CDN delivery | Metadata only — file bytes are never uploaded; URLs are simulated (`harbor://…`). |
| Realtime over WebSockets to other clients | Local simulation: your actions and the simulator emit events into one log. |
| Row-level security enforcement | Policies are prototype state; nothing is enforced server-side because there is no server. |
| REST/GraphQL API, SDKs, migrations, backups | API explorer generates illustrative client code and runs queries locally; no endpoint exists. |

## What is genuinely real

Everything listed under *Features* in the README works offline in your browser:
state is persisted in `localStorage`, JSON import/export round-trips your data,
and the domain interactions (editing, querying, or test execution, depending on
the tool) are actually performed — locally.

## What would require a backend

Multi-user sync, real credentials, server-side enforcement, hosted storage,
cross-device access and anything involving other people's browsers all require
a server you operate. If you need those, treat this project as a free prototype
and learning tool, export your JSON, and graduate to a self-hosted stack you control.

## Data and privacy

- No network calls, no analytics, no accounts.
- Data lives only in your browser's `localStorage` for this file/origin.
- Clearing site data deletes it — export JSON backups for anything important.
- Never enter real passwords or secrets into a local simulator.

## Pro upgrade (this version)

- Table editor: create/drop tables, insert/duplicate/delete rows, click-to-edit typed cells, search and sorting
- **SQL lab**: a real local mini-SQL engine — `SELECT cols|*|count(*) … WHERE … ORDER BY … LIMIT`, `INSERT`, and `UPDATE`/`DELETE` that **refuse to run without WHERE** (safety rule), with query history, examples and an explain plan that uses your indexes
- **Schema studio**: inferred column types, primary keys, `*_id` relationship inference, add-column, index create/drop, and **schema.sql export** (DDL + row-level-security statements)
- **Policy tester**: table × action × role decision with deny-by-default explanation, on top of the policy builder
- **Ops center**: health checks (duplicate keys, empty tables, policy coverage, unconfirmed users, backups), local backup snapshots with restore, audit-log CSV export
- Edge-function **templates** (hello / count-rows / validate-email) invoked locally — no arbitrary code execution, by design
- Scheduled jobs that run while the page is open, CSV import (duplicate-key safe) and export
- Auth simulator (passwords length-checked, never stored), storage buckets (metadata only), realtime event stream, API explorer that really queries local data
- Hardened import (2 MB cap, schema validation, prototype-pollution stripping), CSP meta, keyboard shortcuts, responsive + accessible UI

These additions are genuinely functional locally; they do not change the hosted-platform limits in the table above.

## Engine upgrade (v3)

- **SQL engine v2**: JOIN … ON, GROUP BY with count/sum/avg/min/max, DISTINCT, OFFSET, AND/OR/NOT with parentheses, IN / IS NULL / LIKE / ILIKE, multi-row INSERT (commas inside strings OK), multi-column UPDATE, CREATE/DROP TABLE, ALTER TABLE ADD COLUMN. Still a documented subset — no subqueries, window functions, transactions across statements except the atomic script runner (snapshot rollback).
- **RLS enforcement (local)**: policies are enforced on the REST simulator, API explorer, SQL lab, saved queries and scripts, with the role derived from the simulated session (public / authenticated / admin), deny-by-default. The Tables grid remains the local “service role” and is labelled as bypassing policies. This teaches the model; it is not server-side security.
- **REST simulator**: `GET/POST/PATCH/DELETE /rest/v1/<table>` with `eq/neq/gt/gte/lt/lte/ilike` filters, select/order/limit/offset, and 200/201/400/403/404/409/422 responses. No network endpoint exists.
- **Cross-tab realtime**: presence and row/auth/storage events sync live between tabs of the same browser via BroadcastChannel. Other devices/users still need a server.
- **Storage**: files ≤700 KB keep real bytes locally (preview + download); larger files stay metadata-only. Exported JSON includes stored bytes — mind the size.
- **ERD + constraints**: SVG entity diagram with inferred `*_id` relations; unique / not-null / foreign-key constraints checked on REST inserts and by Validate-all.