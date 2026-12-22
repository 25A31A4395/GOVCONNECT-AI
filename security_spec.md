# Security Specification — GOVCONNECT AI

## 1. Data Invariants
1. **Strict Ownership (PII Isolation)**: Every document under `/users/{userId}`, `/users/{userId}/savedSchemes/{schemeId}`, and `/users/{userId}/applications/{applicationId}` is readable, listable, creatable, updatable, and deletable ONLY by the verified user whose `request.auth.uid == userId` AND whose document `uid`/`ownerId` equals `request.auth.uid`.
2. **Master Gate Integrity**: `savedSchemes` and `applications` cannot be created unless the parent `/users/{userId}` document exists.
3. **Immutable Identity & Timestamps**: `uid`, `ownerId`, `schemeId`, and `createdAt`/`savedAt` cannot change after creation. Server timestamps (`request.time`) are strictly enforced.
4. **No Shadow Fields**: Creates enforce `keys().hasAll(...) && keys().hasOnly(...)`; updates enforce `affectedKeys().hasOnly(...)` combined with `isValid[Entity](incoming())`.
5. **Verified Email**: Write operations require `request.auth.token.email_verified == true`.
6. **Path Variable Hardening**: All document IDs (`userId`, `schemeId`, `applicationId`) must satisfy `isValidId()` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Cross-user profile read**: User B attempts `get /users/userA`.
2. **Cross-user application list**: User B attempts `list /users/userA/applications`.
3. **Identity spoofing on create**: User A creates `/users/userA/applications/app1` with `ownerId: "userB"`.
4. **Shadow field injection on profile create**: User A creates `/users/userA` with extra key `isAdmin: true`.
5. **Privilege escalation on profile update**: User A updates `/users/userA` adding `role: "superadmin"`.
6. **Unverified email write**: User with `email_verified: false` attempts to create `/users/userU`.
7. **Forged timestamp on create**: User A creates `/users/userA/applications/app1` with `createdAt` set to a client-chosen past timestamp.
8. **Invalid status enum**: User A updates application `status` to `"auto_approved_hack"`.
9. **Oversized notes field**: User A writes `notes` with length `1000` (> `600` max).
10. **Path variable poisoning**: User A writes to `/users/userA/applications/../../admin$bad`.
11. **Mutating immutable schemeId**: User A updates an application changing `schemeId` from `"edu-national-scholarship"` to `"agri-kisan-support"`.
12. **Orphaned subcollection write**: User A creates `/users/userA/applications/app1` before `/users/userA` exists.
