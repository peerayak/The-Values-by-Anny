# Security Specification for The Values by Anny

## 1. Data Invariants
- A user document must have a valid `email`, `phoneNumber`, and a `role`.
- The `role` must always be 'user' upon self-registration.
- `createdAt` and `updatedAt` must be set using server timestamps.
- Users can only read and write their own data.

## 2. The "Dirty Dozen" Payloads (Red Team Test Cases)
1. **Identity Spoofing**: Attacker tries to create a user document with a different `userId` in the path than their `request.auth.uid`.
2. **Privilege Escalation**: Attacker tries to set `role: 'admin'` during registration.
3. **Shadow Fields**: Attacker tries to inject `isVerified: true` into their user document.
4. **ID Poisoning**: Attacker tries to use a 1KB string as their `userId`.
5. **Timestamp Fraud**: Attacker tries to set a past date for `createdAt`.
6. **Cross-User Leak**: Authenticated User A tries to `get` User B's profile.
7. **Unauthenticated Write**: Non-logged in user tries to create a profile.
8. **Immutable Field Attack**: User tries to change their `createdAt` timestamp during an update.
9. **Missing Required Field**: Attacker tries to save a user without a `phoneNumber`.
10. **Type Poisoning**: Attacker tries to save `phoneNumber` as a boolean.
11. **Malicious Regex**: Attacker tries to use a document ID containing path traversal characters.
12. **Collection Sweep**: Attacker tries to `list` the entire `users` collection.

## 3. Test Runner (Mock Tests Logic)
The `firestore.rules` will be designed to block all the above.
