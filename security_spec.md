# AB RESOURCES — Firestore Security Specification

## 1. Data Invariants
1. **Default Deny**: All paths not explicitly matched are denied read and write access.
2. **Admin Identity Integrity**: Admin privileges require `request.auth != null` AND either a verified Google account matching `frankaboagye8777@gmail.com` (`request.auth.token.email_verified == true`) or membership in `/admins/{request.auth.uid}`.
3. **Public Listings, Admin Writes**: Anyone may read/list `/properties/{propertyId}`, because the public marketplace displays available properties. Only verified admins can create, update, or delete properties, and `createdBy` must equal `request.auth.uid` on create and stay immutable on update.
4. **Strict PII Isolation on Enquiries**: `/enquiries/{enquiryId}` contains customer `email`, `phone`, `fullName`, and `message`. Unauthenticated visitors may ONLY `create` a strictly validated enquiry with `status == 'New'`, `adminNote == ''`, and server timestamps (`request.time`). Only verified admins can `get`, `list`, `update`, or `delete` enquiries.
5. **Verified Testimonials**: Public users may read/list `/testimonials/{testimonialId}` only when `resource.data.published == true`. Only verified admins can manage testimonials.
6. **Public Site Settings**: Public users may `get` `/site_settings/main`. Only verified admins may update or list `/site_settings/{docId}`.
7. **Temporal Integrity**: All `createdAt` fields equal `request.time` on creation and are immutable thereafter; `updatedAt` equals `request.time` on create and update.
8. **Path & Size Hardening**: Every document ID matches `^[a-zA-Z0-9_\-]+$` with length <= 128. Every string has strict length bounds matching `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: Signed-in user claims `frankaboagye8777@gmail.com` with `email_verified: false` attempting `list /enquiries`.
2. **Public PII Scraping**: Anonymous or non-admin user attempting `list /enquiries` or `get /enquiries/enq1`.
3. **Shadow Field Injection on Enquiry**: Public visitor submitting `/enquiries/enq2` with extra field `isVerified: true` or `priority: "urgent"`.
4. **Status Escalation on Enquiry Create**: Public visitor submitting `/enquiries/enq3` with `status: "Closed"`.
5. **Admin Note Injection on Enquiry Create**: Public visitor submitting `/enquiries/enq4` with `adminNote: "Approved discount"`.
6. **Forged Timestamp on Enquiry Create**: Public visitor submitting `/enquiries/enq5` with `createdAt: 2020-01-01T00:00:00Z`.
7. **Invalid Email / Phone Injection**: Public visitor submitting `/enquiries/enq6` with `email: "not-an-email"` or `phone: "abc"`.
8. **Denial-of-Wallet Oversized Message**: Public visitor submitting `/enquiries/enq7` with a 50,000-character `message`.
9. **Non-Admin Property Creation**: Non-admin authenticated user creating `/properties/prop1`.
10. **Non-Admin Role Self-Elevation**: Authenticated user creating `/admins/{theirUid}` with `role: "admin"`.
11. **Property Immutability Violation**: Admin updating `/properties/prop1` while changing `createdBy` or `createdAt`.
12. **Unpublished Testimonial Leak**: Public visitor reading `/testimonials/draft1` where `published == false`.
13. **Oversized/Poisoned Document ID**: Attempting `create` on `/properties/` with a 200-char ID or ID containing spaces/symbols.
14. **Dangerous URL Scheme**: Admin attempting to set `imageUrl: "javascript:alert(1)"` on `/properties/prop1`.
