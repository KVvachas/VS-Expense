# VS Expense Manager

> **Universal Shared Living, Hostel & Apartment Expense Management Platform**  
> **A product of VSFreedomSolutions. All rights reserved.**

---

## 1. Overview & Technology Stack

**VS Expense Manager** is an enterprise-grade, universal, full-stack web application designed for managing shared residential properties, co-living spaces, apartments, and student hostels worldwide.

- **Product Ownership:** VSFreedomSolutions
- **Backend:** Java 21 LTS, Spring Boot 3.3.4 (Spring Data JPA, Spring Web, Spring Validation)
- **Security:** Spring Security with BCrypt password hashing and stateless JWT bearer authentication
- **Database:** PostgreSQL with Flyway database migrations (In-memory H2 dev profile supported)
- **Documentation:** SpringDoc OpenAPI 3 / Swagger UI
- **Report Engine:** Apache POI (Excel `.xlsx` export) & OpenPDF (Printable `.pdf` export)
- **Financial Arithmetic:** Deterministic integer-paise arithmetic with zero rounding loss
- **Frontend:** React 18, Vite, Tailwind CSS, Lucide React icons, Chart.js / `react-chartjs-2`
- **Containerization:** Multi-stage Docker & Docker Compose (`docker-compose.yml`)

---

## 2. Core Functional Modules

### A. Authentication & Resident Self-Service Portal
- **Administrator Login:** Secured with BCrypt password hashing and JWT authentication (`ROLE_ADMIN`).
- **Resident 10-Digit Mobile Login:** Instant 1-step login with **no passwords or OTP verification required**. Residents simply enter their registered 10-digit mobile number to immediately access their personalized portal.
- **Resident Portal (`/portal`):**
  - Personal financial KPI dashboard: Outstanding balance, total paid, total billed shares.
  - Pending bills breakdown with **1-Click UPI QR Code modal** (`upi://pay?pa=...`) for instant Google Pay / PhonePe / Paytm settlement.
  - Payment transaction history with printable official payment voucher receipts.
  - Room & roommate directory with 1-click contact actions.
- **Audit Logging:** All administrative actions and logins are immutably logged.

### B. House & Property Management
- **Properties:** Manage shared houses, apartments, hostels, and residential complexes with occupancy tracking, addresses, descriptions, and statuses (`ACTIVE`, `INACTIVE`, `ARCHIVED`).
- **Rooms:** Capacity tracking, bed occupancy progress bars, duplicate room name prevention within each house, and room-level financial totals.
- House and room financial summaries aggregate total billed, total collected, outstanding receivables, and property-specific operational costs.

### C. Member Management & Historical Integrity
- Store member contact details, phone numbers, room assignments, joining dates, and notes.
- **Historical Snapshot Rule:** Moving a member to a different room or deactivating a member preserves all historical bill allocations and payment ledgers. Past bills never change when a member relocates.

### D. Bill Management & Equal Distribution
- Supported allocation modes:
  1. **Room-wise:** Selecting a room automatically includes its active members.
  2. **Member-wise:** Select specific individual members.
  3. **Mixed selection:** Combine room selections with individual members (deduplicates automatically).
- **Deterministic Paise-Remainder Allocation Rule:**
  - Converts the bill into integer paise.
  - Divides base paise evenly and deterministically distributes the remaining odd paise one-by-one to the first $R$ members.
  - Guarantees that $\sum_{i=1}^N \text{Share}_i = \text{Total Bill Amount}$ to the exact paise without any rounding loss.
- **Allocation Preview:** Live preview table shows the exact calculated share for each member prior to saving.
- **Safe Bill Cancellation:** Cancelling a bill requires all existing payments to be reversed first to prevent orphaned financial records.

### E. Payment Collection & Auditable Reversals
- Record full or partial payments against member bill allocations.
- Validates that payments cannot exceed the member's remaining balance.
- Automatically generates unique receipts (e.g. `RCP-20261010-A1B2C3`).
- Updates payment status (`UNPAID`, `PARTIALLY_PAID`, `PAID`, `OVERDUE`).
- **Reversal Workflow:** Supports reversing payments with an audit reason, instantly restoring the member's balance and updating the bill status.

### F. Additional Expenses & Operational Separation
- Separate module for maintenance, cleaning, groceries, gas, rent, and repairs.
- Distinguishes between shared bills (assigned to residents) and general administrative operational expenses.

### G. Dashboard & Monthly Reports
- **Dashboard:** Current month billed vs collected KPIs, outstanding receivables, 6-month financial bar charts, category breakdown donut chart, and overdue bill warnings.
- **Monthly Reports:** Full monthly financial reconciliation statement separating billed receivables from actual cash received.
- **Exports:** One-click download of Excel spreadsheets (`.xlsx`) and printable PDF statements (`.pdf`).

---

## 3. Project Structure

```
vs-expense/
├── LICENSE                  # VSFreedomSolutions Commercial Software License
├── backend/
│   ├── src/main/java/com/vsexpense/
│   │   ├── config/          # Spring Security, JWT, CORS, OpenAPI, Jackson
│   │   ├── controller/      # REST endpoints (Houses, Rooms, Members, Bills, Payments, Portal, etc.)
│   │   ├── dto/             # Request & Response DTOs
│   │   ├── entity/          # JPA entities (House, Room, Member, Bill, Payment, etc.)
│   │   ├── enums/           # Domain enumerations
│   │   ├── exception/       # GlobalExceptionHandler & clean JSON errors
│   │   ├── repository/      # Spring Data JPA repositories
│   │   ├── service/         # Business logic, Paise math, Report generator, Portal service
│   │   └── util/            # PaiseMathUtil deterministic arithmetic
│   ├── src/main/resources/
│   │   ├── db/migration/    # Flyway schema V1, V2, V3 migrations
│   │   ├── application.yml  # Main application configuration (defaults to in-memory dev mode)
│   │   └── application-dev.yml # In-memory H2 dev profile
│   ├── mvnw.cmd             # Windows Maven Wrapper
│   ├── mvnw                 # Linux/macOS Maven Wrapper
│   ├── run.bat              # 1-Click Windows run script
│   ├── run-dev.bat          # 1-Click In-Memory H2 launcher
│   ├── Dockerfile
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── api/client.js    # Axios client with JWT interceptor
│   │   ├── components/      # Sidebar, Navbar, Modal, StatsCard, CreateBillModal, etc.
│   │   ├── context/         # AuthContext, ToastContext
│   │   ├── pages/           # Dashboard, Houses, Rooms, Members, Bills, Payments, ResidentPortal, etc.
│   │   └── utils/           # Currency and Date formatters
│   ├── nginx.conf
│   ├── Dockerfile
│   └── package.json
├── postman/
│   └── vs-expense-manager.postman_collection.json
├── docker-compose.yml
├── .env.example
├── start-backend.bat
└── README.md
```

---

## 4. Getting Started Locally

### Option A: 1-Click Launchers (Windows)
1. In `backend/`, run:
   ```cmd
   .\run.bat
   ```
   *(Or run `.\run-dev.bat` for instant in-memory mode with zero database setup required).*
2. In `frontend/`, run:
   ```cmd
   npm run dev
   ```

### Option B: Running with Docker Compose (Recommended for Production)
```bash
docker compose up --build
```
- **Frontend UI:** [http://localhost:5173](http://localhost:5173) or [http://localhost](http://localhost)
- **Backend API:** [http://localhost:8080](http://localhost:8080)
- **Swagger UI:** [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html)

---

## 5. Default Credentials & Sample Data

- **Admin Username:** `admin`
- **Admin Password:** `Admin@123`
- **Resident 10-Digit Direct Login:** `9447123456`, `9847234567`, `9745345678`, `9846789012`

### Loading Sample Demo Dataset
Click the **"Load Sample Demo Data"** banner on the Dashboard or navigate to **Settings &rarr; Seed Sample Dataset**.

This pre-populates:
- 2 Properties: *Greenfield Heights Villa* & *Palm Grove Residency*
- 5 Rooms with capacities and attached bath facilities
- 8 Residents with contact numbers and room assignments
- Realistic bills (Electricity, High-Speed Fiber Internet, House Cleaning, Groceries)
- Partial and full payments via UPI and Cash
- Operational repair and maintenance expenses

---

## 6. API Documentation & Postman

- **Swagger / OpenAPI 3:** [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html)
- **Postman Collection:** Import `postman/vs-expense-manager.postman_collection.json`.

---

## 7. Advanced Settings, UPI QR & Backup Recovery

- **System Preferences:** Configure custom application title, default currency symbol, timezone, bill payment grace period, and custom WhatsApp message templates.
- **WhatsApp 1-Click Reminders:** Directly trigger pre-filled WhatsApp reminder chats for members with pending shares and due date breakdown.
- **UPI QR Code Generation:** Real-time generation of UPI payment QR codes (`upi://pay?pa=...`) on each bill allocation to allow members to scan and pay from Google Pay, PhonePe, or Paytm.
- **Official Payment Voucher Receipts:** Printable payment acknowledgement vouchers with receipt serial numbers, timestamps, payer details, payment mode, UTR reference, and administrator authorization seal.
- **Disaster Recovery & Snapshots:** One-click full JSON export and restore capabilities for database backups and property data migration.

---

## 8. License & Copyright

**Copyright &copy; 2026 VSFreedomSolutions. All Rights Reserved.**  
This software is the proprietary property of **VSFreedomSolutions**. Unauthorized copying, modification, redistribution, or commercial use is strictly prohibited. For terms and conditions, refer to the included [LICENSE](file:///d:/CEP/my%20works/git/poonja%20expence/LICENSE) file.
