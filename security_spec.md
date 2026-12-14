# Security Specification — AgentCraft Test

## 1. Data Invariants
1. A document in `/results/{resultId}` can be created (`create`) by any user when valid, and read (`get`, `list`) ONLY by the verified admin (`pirnazarovshoxruz567@gmail.com` with `email_verified == true`). `update` and `delete` are forbidden for everyone.
2. `resultId` MUST match `^@[a-z0-9_]{5,32}$` (lowercase Telegram username starting with `@`, 5–32 alphanumeric/underscore characters) and MUST equal `request.resource.data.telegram`.
3. Only the exact 6 fields (`name`, `telegram`, `region`, `district`, `answers`, `createdAt`) are permitted — any extra ("shadow") field or missing field is rejected.
4. `answers` MUST be a 20-character string matching `^[ABCD]{20}$`.
5. `region` MUST belong to the 14 official regions of Uzbekistan.
6. `createdAt` MUST strictly equal `request.time` (server timestamp).

## 2. Adversarial Payloads ("Dirty Dozen")
1. Missing `district` field -> `PERMISSION_DENIED`
2. Extra shadow field `isAdmin: true` -> `PERMISSION_DENIED`
3. `answers` with length 19 (`"ABCDABCDABCDABCDABC"`) -> `PERMISSION_DENIED`
4. `answers` with length 21 (`"ABCDABCDABCDABCDABCDA"`) -> `PERMISSION_DENIED`
5. `answers` containing invalid letter (`"ABCDABCDABCDABCDABCX"`) -> `PERMISSION_DENIED`
6. Uppercase `telegram` (`"@Ali_Dev"`) -> `PERMISSION_DENIED`
7. `telegram` mismatch with doc ID (`docId: "@user_one"`, `telegram: "@user_two"`) -> `PERMISSION_DENIED`
8. `telegram` shorter than 5 chars after `@` (`"@abc"`) -> `PERMISSION_DENIED`
9. Client-forged `createdAt` timestamp instead of `serverTimestamp()` -> `PERMISSION_DENIED`
10. Unverified admin email spoof (`email: "pirnazarovshoxruz567@gmail.com"`, `email_verified: false`) reading `/results` -> `PERMISSION_DENIED`
11. Non-admin authenticated user reading (`get` or `list`) `/results` -> `PERMISSION_DENIED`
12. Creating duplicate document with an already-existing `@ali_dev` ID or attempting `update`/`delete` -> `PERMISSION_DENIED`
