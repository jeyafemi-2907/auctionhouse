# Alden & Vale Security Specification

## 1. Data Invariants
1. A public auction lot (`/lots/{lotId}`) cannot be created without a valid alphanumeric ID, a positive `startingBid`, `estimateHigh >= estimateLow`, `bidIncrement > 0`, and `createdAt == updatedAt == request.time`.
2. Non-admin users may only create a lot where `sellerId == request.auth.uid`, `currentBid == startingBid`, `bidCount == 0`, `highestBidderId == ''`, and `status` is `'live'` or `'upcoming'`.
3. Bidding updates on `/lots/{lotId}` must only modify `currentBid`, `bidCount`, `highestBidderId`, `highestBidderName`, and `updatedAt`. `currentBid` must strictly increase by at least `bidIncrement` (or `>= startingBid` on the first bid), `bidCount` must increment by `1`, and `highestBidderId` must equal `request.auth.uid`.
4. Once a lot reaches terminal state `status == 'closed'`, no client updates are permitted except by the verified house admin.
5. Every bid in `/lots/{lotId}/bids/{bidId}` is immutable (no update, no delete) and must atomically match the parent lot's updated `currentBid`, `highestBidderId`, and `updatedAt` via `getAfter(...)`.
6. User profiles (`/users/{userId}`) store PII (`email`). Read and write are strictly limited to `request.auth.uid == userId` or verified admin. No blanket list access is allowed.
7. Watchlist items (`/users/{userId}/watchlist/{lotId}`) and personal bid records (`/users/{userId}/bids/{bidId}`) are strictly scoped to `userId`.
8. Inquiries (`/inquiries/{inquiryId}`) are create-only for verified users with `userId == request.auth.uid` and `status == 'received'`, and list/get are limited strictly to the owner or verified admin.

## 2. The Dirty Dozen Adversarial Payloads
1. **Unverified Admin Spoof**: Sign in with `email: 'jeyafemi2907@gmail.com'` and `email_verified: false`, try to close a lot -> `PERMISSION_DENIED`.
2. **Shadow Field Injection on Lot Create**: Create `/lots/lot_evil` with extra field `isVerified: true` -> `PERMISSION_DENIED`.
3. **Negative / Lower Bid Attack**: Update `/lots/lot_001` with `currentBid: 100` (lower than existing `currentBid`) -> `PERMISSION_DENIED`.
4. **Under-Increment Bid Attack**: Update `/lots/lot_001` with `currentBid: existing.currentBid + 1` (below `bidIncrement`) -> `PERMISSION_DENIED`.
5. **Orphaned Bid Record (Atomicity Bypass)**: Create `/lots/lot_001/bids/bid_fake` without atomically updating `/lots/lot_001` -> `PERMISSION_DENIED`.
6. **Bidder Identity Spoofing**: Update `/lots/lot_001` with `highestBidderId: 'victim_uid'` -> `PERMISSION_DENIED`.
7. **Closed Lot Tampering**: Attempt to bid on a lot with `status: 'closed'` -> `PERMISSION_DENIED`.
8. **Cross-User PII Read**: Read `/users/other_uid` as a signed-in non-admin user -> `PERMISSION_DENIED`.
9. **Path Variable Poisoning**: Create `/lots/../../evil` or 500-char ID -> `PERMISSION_DENIED`.
10. **Client Timestamp Forgery**: Create `/lots/lot_001/bids/bid_1` with backdated `createdAt` -> `PERMISSION_DENIED`.
11. **Inquiry List Scraping**: Run `list` on `/inquiries` without `where('userId', '==', uid)` -> `PERMISSION_DENIED`.
12. **Bid History Deletion / Edit**: Attempt `update` or `delete` on `/lots/lot_001/bids/bid_1` -> `PERMISSION_DENIED`.
