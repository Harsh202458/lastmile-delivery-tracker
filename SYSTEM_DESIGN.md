# System Design Write-Up: Last-Mile Delivery Tracker

**Author**: Senior Software Architect / Staff Engineer  
**Scope**: Core algorithmic & architectural subsystems of the Last-Mile Delivery Platform (≤ 800 words).

---

## 1. Rate Calculation Engine

The Rate Calculation Engine is designed as a **pure, deterministic, and fully configurable service** that computes logistics pricing dynamically without hardcoded constants.

### Key Computational Steps:
1. **Volumetric Weight Calculation**: Packages consume physical cargo space regardless of mass. Volumetric weight is computed using the international courier standard formula:
   $$\text{Volumetric Weight (kg)} = \frac{\text{Length (cm)} \times \text{Breadth (cm)} \times \text{Height (cm)}}{5000}$$
2. **Billable Weight Selection**: The system bills on $\max(\text{Actual Weight}, \text{Volumetric Weight})$. This protects revenue on lightweight, bulky parcels while fairly charging dense items.
3. **Dynamic Rate Card Resolution**: The engine queries the `RateCard` repository using a specificity cascade:
   - Primary route match: `(fromZoneId, toZoneId, orderType)`
   - Fallback generic route match: `(zoneType, orderType, isActive = true)`
   - Separate rate cards exist for **B2C (Retail)** and **B2B (Commercial Bulk)**.
4. **Charge Computation**:
   $$\text{Base Charge} = \text{rateCard.baseRate} \quad (\text{covers up to } \text{baseWeightLimit kg})$$
   $$\text{Extra Weight Charge} = \max(0, \text{Billable Weight} - \text{baseWeightLimit}) \times \text{rateCard.perKgRate}$$
5. **COD Surcharge**: On Cash-on-Delivery orders, a risk and cash handling fee is calculated as $\max(\text{Subtotal} \times \text{codSurchargePct}, \text{minCodFee})$.
6. **Snapshotting**: When an order is placed, calculated components are snapshotted onto the `Order` record, ensuring historical invoice immutability even if an administrator edits rate cards in the future.

---

## 2. Zone Detection Approach

Instead of relying on costly, rate-limited external geocoding APIs that may fail or return ambiguous boundary coordinates, the system employs an **in-database Pin Code Area Registry**:

- **Mapping Registry**: The `Area` table maps 6-digit pin codes directly to relational `Zone` entities (e.g., `110001` $\rightarrow$ `Zone North`).
- **Zone Type Classification**: When an order is evaluated:
  - If $\text{pickupZoneId} = \text{dropZoneId} \implies \mathbf{INTRA\text{-}ZONE}$ (Intra-city local dispatch)
  - If $\text{pickupZoneId} \neq \text{dropZoneId} \implies \mathbf{INTER\text{-}ZONE}$ (Cross-zone transit)
- **Extensibility & Offline Reliability**: Admins can dynamically register new pin codes or reassign boundary localities via the Admin Console without code modifications or service downtime. If an unmapped pin code is entered, the system returns a clear validation error.

---

## 3. Auto-Assignment Logic & Agent Availability

The auto-assignment subsystem ensures efficient dispatch while preventing race conditions across concurrent orders:

```
[Order Confirmed] 
       ↓
[Query AVAILABLE Agents in Pickup Zone] 
       ↓
 (Found) ➔ [Select Nearest via Haversine Geo/Capacity Score]
 (None)  ➔ [Fallback to All Fleet AVAILABLE Agents]
       ↓
[DB Transaction: Update Agent=BUSY + Order=ASSIGNED + Append Immutable Tracking Record]
       ↓
[Dispatch Notifications (Email & SMS) to Customer & Agent]
```

### Technical Design:
- **Availability State Machine**: Agents transition through `AVAILABLE` $\leftrightarrow$ `BUSY` $\leftrightarrow$ `OFFLINE`.
- **Assignment Priority**: The scoring algorithm favors drivers whose home zone matches the order's pickup zone. If agent GPS coordinates are active, the **Haversine formula** determines distance to origin as a tiebreaker.
- **Concurrency & Transaction Safety**: Agent assignment and status transition execute inside an atomic database transaction (`prisma.$transaction`), locking the agent record to prevent double-booking.
- **Graceful Deferral**: If no drivers are on duty, the order safely queues in `CREATED` status with an administrative dispatch alert.

---

## 4. Failed Delivery Handling & Immutable Ledger

Last-mile logistics frequently encounters delivery exceptions (customer door locked, cash unavailable, incorrect landmark). The platform implements a complete recovery loop:

1. **Exception Capture**: The delivery agent flags the order as `FAILED` from their interface and selects a mandatory failure reason.
2. **Resource Release & Customer Alert**:
   - The driver's availability immediately resets to `AVAILABLE`, unblocking their queue for subsequent deliveries.
   - An immediate notification (Email/SMS) alerts the customer explaining the failure reason with a direct reschedule link.
3. **Self-Service Rescheduling**:
   - The customer selects their preferred delivery date and time slot (`Morning`, `Afternoon`, `Evening`) via the portal.
   - Order status transitions to `RESCHEDULED`, updating the target delivery date.
   - Auto-assignment re-triggers to assign an available agent for the upcoming slot.
4. **Immutable Tracking Ledger**:
   - All state transitions are recorded in the append-only `TrackingHistory` table.
   - Updates and deletes are prohibited. Every event captures `orderId`, `status`, `actorId`, `actorRole` (`CUSTOMER`, `AGENT`, `ADMIN`, `SYSTEM`), `timestamp` (`default now()`), and operational notes.
   - This provides complete cryptographic auditability for dispute resolution, compliance, and customer transparency.
