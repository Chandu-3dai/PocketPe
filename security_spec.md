# PocketPe Firestore Security Specification

## 1. Data Invariants
1. **Strict Owner Isolation**: All documents live under `/users/{userId}`. Only the authenticated, verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) can read, create, update, or delete their own profile or subcollection documents.
2. **No Cross-User Enumeration**: `allow list` on `/users` is explicitly denied. All subcollection `list` operations enforce `resource.data.ownerId == request.auth.uid` and `userId == request.auth.uid`.
3. **Immutable Identity & Timestamps**: `ownerId` and `createdAt` can never be mutated after creation. `createdAt` must equal `request.time` on `create`, and `updatedAt` must equal `request.time` on `update`.
4. **Strict Key Allowlists**: Every `create` checks `keys().hasAll(...) && keys().hasOnly(...)` and every `update` checks `incoming().diff(existing()).affectedKeys().hasOnly(...)` wrapped by `isValid[Entity](incoming())`.
5. **Bounded Types & Patterns**: Every string enforces `.size()` limits. IDs match `^[a-zA-Z0-9_\-]+$`, dates match `^[0-9]{4}-[0-9]{2}-[0-9]{2}$`, months match `^[0-9]{4}-[0-9]{2}$`, and numeric amounts enforce positive bounded ranges.
6. **PII Isolation**: User `email` and `phone` live strictly inside `/users/{userId}`, readable only by `isOwner(userId)`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated read of `/users/alice`** -> DENIED (Master Gate fails).
2. **Cross-user read of `/users/alice/transactions/tx1` as Bob** -> DENIED (`isOwner('alice')` fails).
3. **Unverified email write (`email_verified: false`)** -> DENIED (`isVerifiedUser()` fails).
4. **Identity spoofing (`ownerId: 'bob'` in Alice's transaction)** -> DENIED (`data.ownerId == request.auth.uid` fails).
5. **Shadow field injection (`isAdmin: true` on user profile create)** -> DENIED (`keys().hasOnly(...)` fails).
6. **Shadow update (`monthlyBudget: 50000, verified: true`)** -> DENIED (`affectedKeys().hasOnly(...)` fails).
7. **ID poisoning (`txId` = 200 chars or contains spaces/dots)** -> DENIED (`isValidId(txId)` fails).
8. **Negative transaction amount (`amount: -500`)** -> DENIED (`amount > 0` fails).
9. **Oversized notes string (10KB string)** -> DENIED (`notes.size() <= 500` fails).
10. **Client-forged timestamp (`createdAt` != `request.time`)** -> DENIED (Temporal Integrity fails).
11. **Mutating immutable `ownerId` or `createdAt` on update** -> DENIED (Immortal Field fails).
12. **Blanket list query on `/users` collection** -> DENIED (No `allow list` on `/users`).
