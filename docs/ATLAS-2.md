# Atlas 2 development record

## 2026-12-17 · Foundations

Keep the live ledger, owner boundary, existing module routes and ingestion paths intact. No schema changes in this release. Group navigation by planning, finance and personal records. Use shared panel, control and focus styles. Settings checks explicit links within the current snapshot. Missing targets may be outside the loaded window. Never infer identity from a matching name, payment amount or last four digits.

## Backup and recovery

Settings creates an encrypted .atlas file locally. Version ATLAS02! uses an eight-byte ASCII marker as authenticated data, a random 16-byte salt, a random 12-byte IV and AES-256-GCM ciphertext with a 128-bit tag. PBKDF2-SHA256 uses 600000 iterations and UTF-8 passphrase bytes. The encrypted payload is the original version 1 JSON archive. Keep the passphrase separately. Losing it makes recovery impossible. Legacy JSON is unencrypted. File hashes detect corruption but cannot prove the origin of a legacy archive.

Before release, test a real archive on an isolated account, verify file hashes and compare record counts and links. Restore only missing records. Check the document total against the 100 MiB limit. Keep independent copies and rehearse recovery quarterly. This feature does not schedule off-site backups.

## Release gates

- Confirm Auth Site URL and allowed recovery redirect match the deployed Pages origin and base path. Test fresh, expired and replayed links. Verify second-factor enrollment and recovery before enforcing MFA.
- Identify legacy scheduler subjects before pausing or retiring them. Never delete records on the basis of an empty profile alone.
- Run npm ci, npm run typecheck, npm test and npm run build:pages. Verify mobile navigation, keyboard focus, deep links and backup restore. Commit generated Pages assets only for release.
- Next add owner-scoped persistent relationships, account and card lifecycle, then goals and calendar milestones. Require export and restore coverage before adding new record kinds.

## 2026-12-17 · Planner, wealth and account protection

- Apply supabase/atlas-life.sql and supabase/atlas-mfa.sql in isolated staging first. The latter checks the six existing RPC definitions and aborts if their signatures or implementation pattern has changed. Keep signed ingestion separate. Verify every file access path, session refresh, factor loss and recovery on staging before releasing enrollment.
- The new private table stores one versioned JSON snapshot per authorized subject with up to 5000 items and 4 MiB. Concurrent changes reject stale writers. The existing ledger stays independent. New records use explicit UUID references. The current picker only knows loaded entries. Link targets may later become unavailable. No cascading deletes.
- Wealth is a manual per-currency register. Assets plus investments less debt. Earmarked savings are excluded. TND uses three decimal places in this register. Card statuses are owner entered and matched by type and last four digits. Do not store full numbers. Existing activity filtering still uses the last four digits.
- Planner displays dated tasks, goals, follow-ups and manual calendar items. Today shows the first three unfinished plans. Calendar items are date-only and do not trigger scheduled alerts. Only the encrypted complete archive includes the additional snapshot. Restore merges missing IDs without overwriting existing entries.
- Run node --test tests/*.test.mjs. Run node tests/life-db.check.mjs with @electric-sql/pglite in an isolated installation. Run the Pages build and then python tests/life_browser.py with Playwright and CHROMIUM_PATH set. Browser tests use only synthetic sessions, stubbed services and local assets. Static bank artwork is omitted.
- Outstanding release work includes real recovery rehearsal, off-site encrypted storage, authenticated staging and full repository regression tests. The main Pages bundle is unchanged.
