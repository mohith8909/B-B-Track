# Security Specification: AdTrack

## Data Invariants
1. A Campaign must have a valid `name` and `status`.
2. A Deliverable must belong to an existing Campaign.
3. Access to Deliverables is governed by membership in the system (authenticated users).
4. Users cannot modify other users' profiles unless they are admins.
5. `createdAt` fields are immutable.

## The "Dirty Dozen" Payloads (Red Team Test Cases)

1. **Identity Spoofing**: `create` a campaign with `ownerId` set to a different user's UID.
2. **Privilege Escalation**: `update` a user profile to set `role: 'admin'` as a non-admin.
3. **Ghost Field Injection**: `create` a campaign with an undocumented field `isVerified: true`.
4. **Invalid Type Poisoning**: `update` a campaign's `budget` field with a string `"1M"`.
5. **Resource Exhaustion**: `create` a deliverable with a 1MB string in the `title` field.
6. **Orphaned Write**: `create` a deliverable with a `campaignId` that does not exist.
7. **Temporal Violation**: `update` a campaign's `createdAt` timestamp.
8. **Unauthorized List Query**: `list` deliverables without filtering by the user's authorized scope (if applicable).
9. **State Shortcut**: `update` a deliverable's `approvalStatus` directly to `approved` without going through `pending`.
10. **PII Leak**: `get` another user's profile which contains sensitive fields.
11. **Shadow Update**: `update` a campaign and try to change its `id`.
12. **Malicious ID**: `create` a document with an ID containing shell characters `../../../etc/passwd`.

## Test Results
*Rules will be designed to block all the above.*
