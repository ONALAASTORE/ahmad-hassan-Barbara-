# Security Specification — Ahmad Hassan Barber Firestore

## 1. Data Invariants
1. **Default-Deny Baseline**: Every unspecified collection or path denies both `read` and `write`.
2. **SiteConfig (`/siteConfig/main`)**: Publicly readable (`get` only; no arbitrary `list`), writable only by verified admins (`isAdmin()`). Document ID must be `main` (validated with `isValidId`). Lists are bounded to prevent Denial-of-Wallet storage abuse.
3. **Review (`/reviews/{reviewId}`)**:
   - Public `get`/`list` returns **only** documents where `resource.data.status == 'approved'`.
   - Public `create` is restricted to `status == 'pending'`, valid string sizes (`author` 1–60, `text` 1–300, `source` ≤ 80, `date` ≤ 60), integer `rating` in `[1..5]`, exact `createdAt == request.time`, and strict key allowlist (`hasAll` + `hasOnly`).
   - Only `isAdmin()` can `list` pending/hidden reviews, `update` moderation status (`pending` | `approved` | `hidden`) with `updatedAt == request.time` and immutable `createdAt`, or `delete`.
4. **Appointment (`/appointments/{appointmentId}`)**: Contains client PII (`clientName`, `phone`, `notes`). Public access is completely denied (`read, write: if isAdmin()`).
5. **AdminUser (`/admins/{adminId}`)**: Only verified admins can read; client self-elevation is impossible.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Config Overwrite**: Anonymous `setDoc('/siteConfig/main', { business: ... })` → `PERMISSION_DENIED`.
2. **Self-Approved Public Review**: Unauthenticated `create` on `/reviews/r1` with `status: 'approved'` → `PERMISSION_DENIED`.
3. **Shadow Field Injection on Review**: `create` on `/reviews/r2` with extra field `isVerified: true` → `PERMISSION_DENIED`.
4. **Rating Overflow**: `create` on `/reviews/r3` with `rating: 99` → `PERMISSION_DENIED`.
5. **Oversized Review Text (DoW)**: `create` on `/reviews/r4` with `text` length 5000 chars → `PERMISSION_DENIED`.
6. **Client-Spoofed Timestamp**: `create` on `/reviews/r5` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` → `PERMISSION_DENIED`.
7. **Unauthenticated Pending Review Scraping**: Public `list` on `/reviews` without `where('status', '==', 'approved')` → `PERMISSION_DENIED`.
8. **Public PII Appointment Read**: Non-admin `get` or `list` on `/appointments` → `PERMISSION_DENIED`.
9. **Admin Self-Escalation**: Signed-in non-admin `setDoc('/admins/<uid>', { role: 'admin' })` → `PERMISSION_DENIED`.
10. **Email Spoofing (`email_verified: false`)**: Signed-in user claiming admin email with `email_verified: false` → `PERMISSION_DENIED`.
11. **Malformed Document ID Poisoning**: `create` on `/reviews/../../bad$id!` → `PERMISSION_DENIED`.
12. **Immutable Field Mutation on Update**: Admin `update` on `/reviews/r1` changing `createdAt` or adding shadow key → `PERMISSION_DENIED`.
