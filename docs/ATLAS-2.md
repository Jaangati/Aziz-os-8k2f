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
