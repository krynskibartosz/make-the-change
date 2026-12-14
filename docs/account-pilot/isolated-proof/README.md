# Lisiaro Auth: isolated SMTP contract receipt

2026-12-14 UTC, Linux x86_64. GoTrue v2.199.0, PostgreSQL 17.12
(embedded-postgres package 17.12.0-beta.19), Mailpit v1.35.1.
Verified public-release hashes are recorded in vendor-sha256.txt;
the executables are not included. GoTrue's Linux archive includes migrations.
The embedded-postgres package ships internal links in pg-symlinks.json;
after verifying both operands stay in the package, its vendor
scripts/hydrate-symlinks.js restores the links without network access.

Run from an environment with network loopback and Python 3, using the
checksum-verified vendor executables extracted into a disposable folder:

    bash run-loopback.sh /path/to/postgres /path/to/auth /path/to/auth/migrations /path/to/mailpit

Only ports 43991–43995 on 127.0.0.1 are used, with a scratch DB and Mailpit
without SMTP relay. Do not expose ports or supply production secrets.
The runner stops all of its own processes. Remove its run.* folders after
verification; they may contain synthetic links and tokens. Never commit them.

## Observed result

21 passing assertions on the tested runner, 3 SMTP captures (two signup,
one reset), French and Dutch signup and English recovery. Supabase denied login
before confirmation, accepted correct POST verification, refused all three
replays, returned distinct identities and account-bound sessions, and changed
only B's password (old password rejected; new password accepted; A unchanged).
Observed HTTP: signup 200/200; verify pairs 200/403 x3; recover 200;
user 200/200/200; login 400/400/400/200/200. Auth shutdown was observed and
disposable databases/captures were removed. The packaged scripts replace
hardcoded synthetic secrets with random runtime values; shell/Python syntax
was verified after sanitization. No second runtime run was needed for packaging.

This proves provider and template behavior only, not the Lisiaro browser UI,
hosted SMTP deliverability, live configuration, or operational readiness.
No hosted system, real account, externally delivered email, or deployment
was involved. No contact data, raw emails, DB dump, tokens or passwords
are included.
