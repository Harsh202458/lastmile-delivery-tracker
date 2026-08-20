# 🚀 Last-Mile Delivery Tracker Platform

> **Enterprise-Grade Last-Mile Delivery Management, Pricing Engine & Live Tracking System**  
> 🌐 **Live Web Application**: [https://lastmile-delivery-tracker-ashen.vercel.app](https://lastmile-delivery-tracker-ashen.vercel.app)  
> 📂 **GitHub Repository**: [https://github.com/Harsh202458/lastmile-delivery-tracker](https://github.com/Harsh202458/lastmile-delivery-tracker)  
> Built with **React 18 + Vite + TypeScript (Frontend)** and **Node.js + Express + Prisma ORM (Backend)**.

---

## 🌟 Key Features

1. **Role-Based Portals**:
   - **Customer Portal**: Create shipments, preview volumetric vs actual weight charges, view active orders, track real-time delivery timelines, and reschedule failed deliveries.
   - **Delivery Agent Portal**: Toggle duty availability (`AVAILABLE`, `BUSY`, `OFFLINE`), manage active delivery queues, progress status lifecycle (`Picked Up` ➔ `In Transit` ➔ `Out for Delivery` ➔ `Delivered` / `Failed`), and submit failure reasons.
   - **Admin Operations Command Center**: Live KPIs, revenue metrics, order filtering, status overrides with mandatory audit notes, manual & auto agent assignment, zone & pin code registry, and zero-hardcoded rate card management.
   - **Public Tracking Portal**: Search any shipment reference (e.g. `ORD-2026-0001`) to inspect immutable tracking timelines, actor timestamps, and driver dispatch details.

2. **Configurable Pricing Engine (Zero Hardcoded Rates)**:
   - **Volumetric Weight Formula**: `(Length × Breadth × Height) / 5000`
   - **Billable Weight Selection**: `max(actualWeightKg, volumetricWeightKg)`
   - **Zone Auto-Detection**: Origin and destination pin codes automatically map to delivery zones.
   - **Zone Types**: Dynamic determination of `INTRA` (same zone) vs `INTER` (inter-zone cross routes).
   - **Order Categories**: Separate pricing rules for `B2C` (Retail) and `B2B` (Bulk Commercial).
   - **COD Surcharge**: Percentage-based cash handling fee with configurable minimum threshold.

3. **Auto-Assignment & Fleet Management**:
   - Intelligent driver matching prioritizing active available agents in the pickup zone with geo/capacity scoring.
   - Dynamic availability state machine (`AVAILABLE` ➔ `BUSY` ➔ `AVAILABLE`).
   - Transactional safety preventing duplicate assignments.

4. **Immutable Audit & Tracking Ledger**:
   - Every status transition is stored as an immutable audit record with cryptographic timestamps, actor ID, actor role (`CUSTOMER`, `AGENT`, `ADMIN`, `SYSTEM`), location, and notes.

5. **Failed Delivery & Self-Service Reschedule**:
   - Immediate notification dispatch upon delivery failure.
   - Customer can choose a preferred date and time slot.
   - Automatic re-dispatch and agent assignment for the new slot.

6. **Notification Service**:
   - Transactional Email (SendGrid / SMTP) and SMS logging.
   - All notifications recorded in the database audit log.

---

## 🏗️ Architecture & Tech Stack

```
lastmile-delivery-tracker/
├── client/                     # React 18 + Vite + TypeScript Frontend
│   ├── src/
│   │   ├── components/         # Navbar, OrderCalculator, TrackingTimeline, RescheduleModal
│   │   ├── views/              # CustomerPortal, AgentPortal, AdminPortal, PublicTracking
│   │   ├── services/api.ts     # Centralized REST Client
│   │   ├── types.ts            # TypeScript Schemas
│   │   └── index.css           # Glassmorphism & Modern Design System
│   └── package.json
│
├── server/                     # Node.js + Express + Prisma Backend
│   ├── prisma/
│   │   ├── schema.prisma       # Relational Database Schema
│   │   └── seed.ts             # Rich Initial Data Seeder
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/           # JWT Authentication & RBAC
│   │   │   ├── pricing/        # Pure Pricing Engine
│   │   │   ├── agents/         # Auto-Assignment & Fleet Engine
│   │   │   ├── orders/         # Lifecycle Management & Transitions
│   │   │   ├── zones/          # Zone & Pin Code Registry
│   │   │   ├── ratecards/      # Dynamic Rate Card CRUD
│   │   │   ├── tracking/       # Immutable Timeline & Audit
│   │   │   ├── reschedule/     # Failed Delivery Recovery Flow
│   │   │   ├── notifications/  # Email & SMS Service
│   │   │   └── admin/          # Analytics & Command Center
│   │   ├── middleware/         # Auth & Error Handling
│   │   ├── app.ts              # Express Server Bootstrap
│   │   └── server.ts
│   └── package.json
│
├── SYSTEM_DESIGN.md            # 800-word System Design Write-up
└── README.md
```

---

## ⚡ Quick Start Guide (Run Locally)

### 1. Prerequisites
- **Node.js** (v18+ or v20 LTS recommended)
- **npm** (v9+)

### 2. Backend Setup
```bash
cd server
npm install

# Initialize Database & Seed Master Data
npx prisma db push
npx tsx prisma/seed.ts

# Start Backend Server (Port 5000)
npm run dev
```

### 3. Frontend Setup
In a new terminal:
```bash
cd client
npm install

# Start Frontend Dev Server (Port 5173)
npm run dev
```
Open **`http://localhost:5173/`** in your browser.

---

## 🔑 Default Demonstration Credentials

Use the **Quick Demo Switcher** bar at the bottom of the screen or login with:

| Role | Email | Password | Access Level |
|---|---|---|---|
| **Admin** | `admin@deliverytracker.com` | `Admin@123` | Full Operations, Overrides, Rate Cards, Zones |
| **Customer** | `customer@gmail.com` | `Customer@123` | Book Shipments, Track Orders, Reschedule |
| **Agent (North)** | `agent.rahul@deliverytracker.com` | `Agent@123` | Delivery Queue, Status Lifecycle Updates |
| **Agent (South)** | `agent.priya@deliverytracker.com` | `Agent@123` | Delivery Queue, Status Lifecycle Updates |

---

## 🧮 Rate Calculation Logic & Worked Example

### 1. The Core Formulas
1. **Volumetric Weight**:
   $$\text{Volumetric Weight (kg)} = \frac{\text{Length (cm)} \times \text{Breadth (cm)} \times \text{Height (cm)}}{5000}$$
2. **Billable Weight**:
   $$\text{Billable Weight} = \max(\text{Actual Weight}, \text{Volumetric Weight})$$
3. **Base & Weight Charges**:
   $$\text{Extra Weight} = \max(0, \text{Billable Weight} - \text{Base Weight Limit})$$
   $$\text{Subtotal} = \text{Base Rate} + (\text{Extra Weight} \times \text{Per-Kg Rate})$$
4. **COD Surcharge**:
   $$\text{COD Fee} = \max\left(\frac{\text{Subtotal} \times \text{COD \%}}{100}, \text{Min COD Fee}\right)$$
   $$\text{Total Price} = \text{Subtotal} + \text{COD Surcharge}$$

### 2. Worked Numerical Example
Consider a package booked from **Zone North (110001)** to **Zone East (110091)**:
- **Dimensions**: $40\text{ cm} \times 30\text{ cm} \times 25\text{ cm}$
- **Actual Weight**: $2.0\text{ kg}$
- **Calculated Volumetric Weight**: $\frac{40 \times 30 \times 25}{5000} = 6.0\text{ kg}$
- **Selected Billable Weight**: $\max(2.0, 6.0) = \mathbf{6.0\text{ kg}}$ *(Volumetric weight applies)*
- **Resolved Rate Card**: `Inter-Zone B2C Express`
  - Base Rate: **₹80.00** (covers up to $0.5\text{ kg}$)
  - Per-Kg Rate: **₹25.00/kg**
  - COD Fee: $2.5\%$ (min **₹25.00**)
- **Extra Weight**: $6.0 - 0.5 = 5.5\text{ kg}$
- **Weight Surcharge**: $5.5 \times ₹25 = \mathbf{₹137.50}$
- **Subtotal**: $₹80.00 + ₹137.50 = \mathbf{₹217.50}$
- **COD Surcharge**: $2.5\% \text{ of } 217.50 = ₹5.44 \implies \text{Min fee } \mathbf{₹25.00}$ applies
- **Total Billable Amount**: $₹217.50 + ₹25.00 = \mathbf{₹242.50}$

---

## 📡 API Reference Catalog

| Module | Method | Endpoint | Description | Auth Required |
|---|---|---|---|---|
| **Auth** | `POST` | `/api/auth/register` | Customer self-registration | Public |
| **Auth** | `POST` | `/api/auth/login` | Login for all roles (returns JWT) | Public |
| **Auth** | `GET` | `/api/auth/me` | Current profile inspection | Bearer Token |
| **Pricing** | `POST` | `/api/orders/calculate` | Real-time rate calculation preview | Bearer Token |
| **Orders** | `POST` | `/api/orders` | Create shipment & trigger auto-assign | Customer / Admin |
| **Orders** | `GET` | `/api/orders` | List orders (filtered by status/zone) | Authenticated |
| **Orders** | `GET` | `/api/orders/:id` | Get full order details & timeline | Authenticated |
| **Orders** | `PATCH` | `/api/orders/:id/status` | Agent forward status update | Agent / Admin |
| **Orders** | `PATCH` | `/api/orders/:id/override-status` | Admin status override with audit note | Admin |
| **Orders** | `POST` | `/api/orders/:id/assign` | Manual or auto agent assignment | Admin |
| **Tracking** | `GET` | `/api/tracking/:orderNumber` | Public shipment tracking lookup | Public |
| **Reschedule**| `POST` | `/api/reschedules` | Submit reschedule request for failed order | Customer |
| **Zones** | `GET` | `/api/zones` | List all active delivery zones | Public |
| **Rate Cards**| `GET/POST`| `/api/ratecards` | Rate card configuration CRUD | Admin |
| **Admin** | `GET` | `/api/admin/stats` | System analytics KPIs & counts | Admin |
| **Admin** | `GET` | `/api/admin/notifications` | Dispatched notification audit logs | Admin |

---

## 🗄️ Database Schema Summary (Prisma)

- **`User`**: Authentication credentials, roles (`CUSTOMER`, `AGENT`, `ADMIN`), contact info.
- **`Zone`**: Delivery territories (e.g. `Zone North`, `Zone South`, `Zone East`, `Zone West`).
- **`Area`**: Pin codes mapped to zones for automatic route detection.
- **`RateCard`**: Configurable pricing rules per `zoneType` (`INTRA`/`INTER`) and `orderType` (`B2B`/`B2C`).
- **`DeliveryAgent`**: Driver profile, home zone, vehicle info, and live availability (`AVAILABLE`, `BUSY`, `OFFLINE`).
- **`Order`**: Dimensions, weights, pricing snapshot, status lifecycle, assigned driver, customer link.
- **`TrackingHistory`**: **Immutable append-only ledger** storing timestamp, status, actor role, actor name, and notes.
- **`RescheduleRequest`**: Preferred date, time slot, and reason for rescheduled shipments.
- **`Notification`**: Audit log of sent emails and SMS notifications.
