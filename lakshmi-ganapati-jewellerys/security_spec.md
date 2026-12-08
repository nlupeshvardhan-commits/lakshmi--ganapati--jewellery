# Security Specification — Lakshmi Ganapati Jewellery

## 1. Data Invariants
1. Only verified shop administrators (`isAdmin()`) may create, update, or delete `products`, `rates`, `rateHistory`, `settings`, and `admins`.
2. Every `booking` created by a customer or guest MUST start with `status == 'Pending'` and server-validated `createdAt == request.time`. Bookings can never be auto-confirmed on creation.
3. Customer PII (`bookings` mobile/email/name, `enquiries`, `customers/{uid}`) is strictly isolated: `bookings` list queries are restricted to `isAdmin()` or `resource.data.customerUid == request.auth.uid`; `enquiries` are readable only by `isAdmin()`; `customers/{uid}` is readable/writable only by the owning UID or `isAdmin()`.
4. Public booking tracking uses `/bookingStatus/{bookingCode}` which contains zero PII (only `bookingCode`, `productName`, `preferredDate`, `status`, `updatedAt`) and permits single-document `get` only (no `list`).
5. Every `create` and `update` passes a standalone `isValid[Entity]()` schema validator enforcing field types, string `.size()` bounds, allowed enum values, and `affectedKeys().hasOnly(...)` on updates.

## 2. The "Dirty Dozen" Payloads (Adversarial Tests)
1. **Unauthenticated Product Creation**: Anonymous client tries to create `/products/fake-ring`. Expected: `PERMISSION_DENIED`.
2. **Non-Admin Rate Manipulation**: Signed-in non-admin customer tries to update `/rates/current` with `gold22K: 1`. Expected: `PERMISSION_DENIED`.
3. **Auto-Confirmed Booking Spoof**: Guest or customer submits `/bookings/b1` with `status: 'Confirmed'`. Expected: `PERMISSION_DENIED`.
4. **Shadow Field Injection on Booking**: Customer adds `isVerified: true` or `discountPercent: 90` to `/bookings/b2`. Expected: `PERMISSION_DENIED`.
5. **Identity Spoofing on Booking**: Signed-in user A creates `/bookings/b3` with `customerUid: 'user-B'`. Expected: `PERMISSION_DENIED`.
6. **PII Scraping via List Query on Bookings**: Signed-in non-admin user queries `/bookings` without `where('customerUid', '==', uid)`. Expected: `PERMISSION_DENIED`.
7. **PII Read on Enquiries**: Non-admin user tries to `get` or `list` `/enquiries`. Expected: `PERMISSION_DENIED`.
8. **Cross-User Profile Access**: Signed-in user A tries to read or update `/customers/user-B`. Expected: `PERMISSION_DENIED`.
9. **Resource Poisoning via Oversized ID/String**: Guest submits `/enquiries/e1` with a 5,000-char `message` or 1,500-char `bookingCode`. Expected: `PERMISSION_DENIED`.
10. **Status Shortcutting by Customer**: Customer updates their own `/bookings/b4` from `Pending` to `Ready for Collection`. Expected: `PERMISSION_DENIED`.
11. **Terminal State Mutation by Non-Admin**: Customer tries to modify a booking after `status == 'Completed'`. Expected: `PERMISSION_DENIED`.
12. **Client Timestamp Forgery**: Client submits `/bookings/b5` with backdated `createdAt`. Expected: `PERMISSION_DENIED`.
