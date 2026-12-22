# Security Specification - دكتور هايس (hiace-doctor)

## 1. Data Invariants
1. Every document under `/users/{userId}/...` belongs strictly to `userId` (`ownerId == userId == request.auth.uid`), with `email_verified == true`.
2. No user can read, list, create, update, or delete another workshop's buses, customer phone numbers (PII), inspections, injector logs, DPF logs, manual corrections, reminders, repairs, or paired devices.
3. All document IDs (`userId`, `busId`, `inspectionId`, `logId`, `corrId`, `reminderId`, `repairId`, `deviceId`) must match `^[a-zA-Z0-9_\-]+$` and stay `<= 128` characters.
4. All strings must have bounded `.size()` checks; `dtcs` array on inspections is strictly bounded (`size() <= 30`) and element 0 validated when non-empty.
5. `ownerId` and `createdAt` are immutable after creation; `createdAt` on create and `updatedAt` on update must equal `request.time`.
6. Injector compensation `newCode` must be exactly 30 characters (`size() == 30`).

## 2. The "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Cross-Tenant Bus Read**: User B attempts `get(/users/userA/buses/bus1)` -> Denied.
2. **Blanket List Query**: User B attempts `list(/users/userA/buses)` -> Denied.
3. **Identity Spoofing on Create**: User A attempts `create(/users/userA/buses/bus1)` with `ownerId: "userB"` -> Denied.
4. **Shadow Field Injection**: User A creates a `Bus` with extra field `isAdmin: true` -> Denied by `keys().hasOnly(...)`.
5. **Unverified Email Bypass**: Authenticated user with `email_verified: false` writes to `/users/userA/buses/bus1` -> Denied.
6. **ID Poisoning**: User A writes `/users/userA/buses/<1500-char-id>` -> Denied by `isValidId()`.
7. **Timestamp Forgery**: User A creates a `Bus` with client-supplied `createdAt` not equal to `request.time` -> Denied.
8. **Immutable Field Tampering**: User A updates a `Bus` and tries to alter `ownerId` or `createdAt` -> Denied.
9. **Unbounded Array / Type Poisoning**: User A creates an `Inspection` with 31 items in `dtcs` or `dtcs[0]` as an integer -> Denied.
10. **Invalid Injector Code Length**: User A creates an `InjectorLog` with a 12-character `newCode` instead of 30 chars -> Denied.
11. **Missing Required PII Protection**: Unauthenticated request reads `/users/userA/reminders/rem1` (containing `customerPhone`) -> Denied.
12. **Shadow Update Bypass**: User A updates `/users/userA/repairs/rep1` adding an unknown `secretNote` key -> Denied by `affectedKeys().hasOnly(...)`.
