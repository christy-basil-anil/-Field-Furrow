# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Producer Integrity**: A `Product` or `HarvestVideo` cannot be created unless its referenced `farmerId` exists in `/farmers/{farmerId}` and the authenticated creator either owns that farmer document (`ownerUid == request.auth.uid`) or is a verified `Admin`.
2. **Role Escalation Prevention**: Users can register `/users/{userId}` only for their own UID with `role` in `['farmer', 'customer']` — never `admin`, and cannot mutate `role` or `uid` after creation unless via an Admin.
3. **PII Isolation**: `/users/{userId}` contains user email and role and is readable ONLY by `request.auth.uid == userId` or `isAdmin()`. Public storefront collections (`/farmers`, `/products`, `/videos`) exclude private account PII.
4. **Temporal & Ownership Immutability**: `ownerUid` and `createdAt` are immutable on update; `createdAt` must equal `request.time` on create, and `updatedAt` must equal `request.time` on create and update.
5. **Strict Schema & Bounds**: Every string validates `.size()` bounds; every array validates `.size() <= MAX` and element types; every document enforces exact `keys().hasAll(...) && keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Write**: Create `/farmers/farm_1` with `request.auth == null` -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: Create `/products/prod_1` with `email_verified: false` -> `PERMISSION_DENIED`.
3. **Admin Escalation**: Create `/users/user_abc` with `role: "admin"` -> `PERMISSION_DENIED`.
4. **Role Mutation**: Update `/users/user_abc` changing `role` from `"customer"` to `"farmer"` -> `PERMISSION_DENIED`.
5. **PII Cross-Read**: `get(/users/other_uid)` or `list(/users)` by non-admin -> `PERMISSION_DENIED`.
6. **Orphaned Product**: Create `/products/prod_bad` with `farmerId: "nonexistent_farm"` -> `PERMISSION_DENIED`.
7. **Cross-Farm Hijack**: User A creates `/products/prod_hijack` referencing User B's `farmerId` -> `PERMISSION_DENIED`.
8. **Shadow Field Injection**: Create `/products/prod_shadow` including extra key `"isVerified": true` -> `PERMISSION_DENIED`.
9. **Owner Spoofing**: Create `/farmers/farm_spoof` with `ownerUid: "someone_else"` -> `PERMISSION_DENIED`.
10. **ID Poisoning**: Create `/products/${'a'.repeat(200)}` or `/products/bad$id` -> `PERMISSION_DENIED`.
11. **Timestamp Forgery**: Create `/farmers/farm_time` with client-supplied past `createdAt` != `request.time` -> `PERMISSION_DENIED`.
12. **Resource Poisoning (Oversized Bio/Array)**: Create `/farmers/farm_big` with `bio` > 1500 chars or `farmPhotos` > 6 items -> `PERMISSION_DENIED`.
