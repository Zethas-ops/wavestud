# WAVES.STUD - SYSTEM SOLUTION BLUEPRINT & PRD
**Senior Solution Architect & Product Manager Design Deck**

---

## 1. Product Requirement Document (PRD)

### 1.1 Executive Summary
WAVES.STUD is an indie collective, promoter, and creative digital agency founded by artists, writers, and music promoters in Cirebon, Indonesia. The collective organizes premier local festivals (e.g., *Dermaga Festival*, *Port Of Play*, *Pentas Irama*), represents hand-picked regional musicians/MCs, publishes experimental poetry books, and operates co-branded brand activation consulting campaigns (e.g., *Rempah Embassy*, *Vortice*).
**Goal:** Build an elite, all-in-one culturally driven platforms integrating a multi-venue booking CMS, e-commerce merch store, interactive ticketing with live QR-checkpoint scanning simulator, talent/partnership galleries, and an internal business intelligence analytics console under a Dark Swiss Editorial layout.

### 1.2 Core Scope Matrix
| Module | Feature | Target User | Requirement Level |
| :--- | :--- | :--- | :--- |
| **01. Portfolio CMS** | Infinite masonry gallery, narrative agency statistics, client project displays. | General Public | High Performance |
| **02. Ticketing Engine**| Tiered pricing (Early bird, Presale, VVIP), invoice billing, booking state managers. | Event Attendees | Secure ACIDs / Scalable |
| **03. QR Scanner App** | Interactive webcam scanning mock, verification logs, duplicate detection. | Ticket Checkers | Real-time / Safe |
| **04. E-Commerce** | Variant sizes, shipping costs simulation, stock depletion counter. | Merch Collectors | Transactional |
| **05. Talent Manager** | Booking requests forms, biografis, sample play lists. | Brand Managers | Lead Capturing |
| **06. Admin Console** | KPI widgets, earnings stats, stock charts, live theme/CMS editors. | Organizers (Admins) | RBAC Protected |

---

## 2. System Architecture Diagram
```
                           +---------------------------+
                           |   Browser Interaction     |
                           |   (React 19 / Vite App)   |
                           +-------------+-------------+
                                         | (HTTPS / TLS)
                                         v
                           +---------------------------+
                           |  Client Router (Express)  |
                           |   & State Management      |
                           +---+-------------------+---+
                               |                   |
         (Firebase Auth & SDK) |                   | (Framer Motion UI / Recharts)
                               v                   v
                     +-------------------+  +--------------------+
                     | Firebase Auth &   |  | Interactive UI &   |
                     | Cloud Firestore   |  | QR Scanning Mock   |
                     +-------------------+  +--------------------+
```

---

## 3. User Flow Diagram (Ticketing Purchase & Gate Check-in)
```
[User explores Events] ──> [Select Ticket Category] ──> [Enters Email & Checkout]
                                                                │
                                                                ▼
   [Gate Scanner Verifies] <── [Generate QR Checksum] <── [Midtrans Mock Pay]
            │
            ├─► Code matches & quota untouched ──► "Admitted / Check-in OK" (200)
            └─► Code matches but Scanned Count > 0 ──► "Duplicate Ticket Alert!" (403)
```

---

## 4. Database ERD (PostgreSQL & Firestore Mappings)

```
   +-------------------+          +-------------------+          +---------------------+
   |       users       |          |      events       |          |    ticket_orders     |
   |-------------------|          |-------------------|          |---------------------|
   | PK uid            |◄──────── | PK id             |◄──────── | PK id               |
   |    email          |          |    name           |          |    eventId (FK)     |
   |    role           |          |    slug           |          |    buyerEmail       |
   |    displayName    |          |    venue          |          |    categoryName     |
   |    createdAt      |          |    ticketCategories|         |    qrCodeToken      |
   +-------------------+          +-------------------+          |    scannedCount     |
                                                                 +---------------------+
   +-------------------+          +-------------------+          +---------------------+
   |     products      |          |      talents      |          |    partnerships     |
   |-------------------|          |-------------------|          |---------------------|
   | PK id             |          | PK id             |          | PK id               |
   |    name           |          |    name           |          |    name             |
   |    category       |          |    category       |          |    category         |
   |    price          |          |    biography      |          |    projectHistory   |
   +-------------------+          +-------------------+          +---------------------+
```

---

## 5. Folder Structure
Our React structure maintains clear architectural cleanliness during growth:
```
/
├── firebase-blueprint.json       # Structural Data Schema Blueprint (JSON Schema)
├── firestore.rules               # Zero-Trust Database Access Rules Match Blocks
├── package.json                  # Managed Project Dependencies (Vite, React 19, Recharts)
├── tsconfig.json                 # Type Checking Constraints
└── src/
    ├── types.ts                  # Shared Platform Entities & Type Declarations
    ├── firebase.ts               # Init, Error Handlers, and Self-Healing Seeder
    ├── index.css                 # Global CSS Imports
    ├── main.tsx                  # Web Mountpoint
    └── App.tsx                   # Master App orchestrating components (Layout, UI modules, Admin)
```

---

## 6. Design System

```
Canvas Base: "#09090b" (Rich Charcoal Black First)
Neon Highlight: "#10b981" (Emerald Green) or "#34d399" (Spring Foam)
Hot Spot Orange: "#ff4d00" (Waves Core Flare)
Swiss Muted Typo: "#a1a1aa" (Muted zinc / Cool metal)

Core Type Pairings:
Display Titles: Space Grotesk / Outfit ExtraBold (Letter tracking -0.05em, leading snug)
General Labels: Inter Medium
Log Monochromes: JetBrains Mono (Tech Accentuation for ticket checksums and analytics codes)
```

---

## 7. API Specification (Mock Midtrans & RajaOngkir Endpoints)

*   `POST /api/payment/checkout`: Initiates ticket transaction lock-in. Generates order checksum mapping on Firestore.
*   `GET /api/shipping/rates?city={city}`: Returns live shipping estimations from RajaOngkir simulating JNE, POS Indonesia, or Tiki.
*   `POST /api/check-in/scan`: Checks-in users and flags the scanned value to prevent double entrance.

---

## 8. Role-Based Access Control (RBAC) Design Matrix

Reviewers can switch roles instantly inside our live testing console to evaluate:
*   **Super Admin:** Unrestricted CMS updates, role swaps, revenue visualization, scanning gates.
*   **Event Manager:** Creating/editing events and artists portfolio. Cannot access merch bookkeeping.
*   **Finance:** Read-only access to ticketing purchases and order bookkeeping. No CMS access.
*   **Merchandise Manager:** Read and write permissions for clothing item collections, mock track numbers.
*   **Ticket Checker:** Dedicated simple scanner gate interface to validate QR ticket codes. Default sandbox check.

---

## 9. Comprehensive Step-by-Step Development Roadmap

1.  **Phase 1: Bootstrapping & Core Setup:** File initialization, blueprint schema mapping, database seeding. (Completed!)
2.  **Phase 2: Master UI & Swiss Layout:** Dark Swiss Agency aesthetic header and footer navigation with interactive cinematic background.
3.  **Phase 3: Gigs Module & Tickets Calculator:** Render lists of showcase events, dynamic pricing checkout simulations, QR-code receipt distribution.
4.  **Phase 4: Merch Store & Shipment Calculators:** Size Selection hooks, quantity counters, checkout simulations incorporating RajaOngkir postal estimators.
5.  **Phase 5: Talent Showcase & Partnership Logs:** Dynamic bio sliders, audio player mocks, lead-capturing forms for talent promoters.
6.  **Phase 6: Live QR Attendance Validator:** Interactive check-in simulator utilizing manual string input, code parser, and duplicate warnings.
7.  **Phase 7: Dashboard BI Analytics:** Real recharts visual graphics of historical tickets, merchandise category outputs, and dynamic role switches.
8.  **Phase 8: CMS Editor Rails:** Interactive content state updater for announcements, product inventory edits, and event publishes.
9.  **Phase 9: Strict QA Build Tests:** Pre-compilation clean tests.
