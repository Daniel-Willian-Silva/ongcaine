# ONG CAINE Firestore Security Specification

## 1. Data Invariants
1. **No Public PII Exposure**: `contact_messages` and `donations` (which contain masked donor data, phone, or email) are strictly unreadable by unauthenticated visitors or non-admin users.
2. **No Client-Forged Confirmed Donations**: Visitors can only create `donations` documents in `paymentStatus == "pending"`. Only an authorized admin (or verified backend webhook sync) may transition `paymentStatus` to `"succeeded"` and append to `transparency_ledger`.
3. **LGPD Explicit Consent**: `contact_messages` creation requires `consent == true` and `status == "new"`.
4. **No Self-Assigned Admin Privileges**: Users cannot set `role: "admin"` on `users/{userId}` or write to `admins/{userId}` unless they are already verified admins.
5. **Published-Only Public Content**: Visitors may only read `projects` where `status == "published"` and `publications` where `published == true`.
6. **Temporal Integrity & Immutability**: `createdAt` and `updatedAt` must equal `request.time` on creation; `createdAt` is immutable on update.
7. **Strict Keys & Size Bounds**: Every collection enforces `hasAll` and `hasOnly` key checks, string `.size()` bounds, and `isValidId()` path validation.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Forged Confirmed Donation**: `POST /donations/d1` unauthenticated with `paymentStatus: "succeeded"`.
2. **Shadow Field Injection on Contact**: `POST /contact_messages/m1` with extra ghost field `isVerified: true`.
3. **Missing LGPD Consent**: `POST /contact_messages/m2` with `consent: false`.
4. **Privilege Escalation on User Profile**: `POST /users/{uid}` signed in as non-admin with `role: "admin"`.
5. **Admin Registry Tampering**: `POST /admins/{uid}` signed in as non-admin.
6. **Public Scraping of Contact PII**: `LIST /contact_messages` unauthenticated or as non-admin.
7. **Public Scraping of Donations**: `LIST /donations` unauthenticated or as non-admin.
8. **Draft Project Leakage**: `GET /projects/draft1` where `status == "draft"` as unauthenticated user.
9. **Path Variable Poisoning**: `POST /contact_messages/bad..id$%20` with invalid characters or >128 chars.
10. **Payload Exhaustion (Denial of Wallet)**: `POST /contact_messages/m3` with 50KB `message` string.
11. **Backdated Timestamp Spoofing**: `POST /contact_messages/m4` with client-supplied `createdAt` != `request.time`.
12. **Unverified Email Spoofing**: Admin write attempt where `request.auth.token.email_verified == false`.
