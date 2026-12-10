# Multi-Vendor E-Book Marketplace

A production-oriented, quality multi-vendor digital e-book marketplace engineered with Next.js (App Router), TypeScript (strict mode), PostgreSQL, Prisma ORM, MinIO (S3-compatible object storage), Redis, and Docker Compose.

Designed for authors and publishers across Ethiopia and international markets to publish, monetize, and distribute digital books (PDF & EPUB) securely to global readers.

---

## 🛠 Tech Stack

### Frontend
- ![Next.js](https://img.shields.io/badge/Next.js-14.2.20-black?style=flat-square&logo=next.js) **Next.js 14** - React meta-framework with App Router and SSR
- ![React](https://img.shields.io/badge/React-18.3.1-61dafb?style=flat-square&logo=react) **React 18** - UI library for interactive components
- ![TypeScript](https://img.shields.io/badge/TypeScript-5.7.2-3178c6?style=flat-square&logo=typescript) **TypeScript** - Type-safe JavaScript with strict mode
- ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4.16-06b6d4?style=flat-square&logo=tailwindcss) **Tailwind CSS** - Utility-first CSS framework
- ![Lucide React](https://img.shields.io/badge/Lucide_React-0.468.0-f97316?style=flat-square&logo=lucide) **Lucide React** - Beautiful SVG icon library

### Backend & Services
- ![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js) **Node.js** - JavaScript runtime
- ![TypeScript](https://img.shields.io/badge/TypeScript-5.7.2-3178c6?style=flat-square&logo=typescript) **TypeScript** - Type-safe backend code

### Database & ORM
- ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?style=flat-square&logo=postgresql) **PostgreSQL 16** - Relational database
- ![Prisma](https://img.shields.io/badge/Prisma-5.22.0-2d3748?style=flat-square&logo=prisma) **Prisma ORM** - Database ORM and query builder

### Storage & Caching
- ![MinIO](https://img.shields.io/badge/MinIO-S3_Compatible-red?style=flat-square&logo=minio) **MinIO** - S3-compatible object storage
- ![Redis](https://img.shields.io/badge/Redis-7-dc382d?style=flat-square&logo=redis) **Redis** - In-memory cache and session store
- ![AWS SDK](https://img.shields.io/badge/AWS_SDK-S3_Client-ff9900?style=flat-square&logo=amazon-aws) **AWS SDK S3** - S3 client for file operations

### Security & Utilities
- ![bcryptjs](https://img.shields.io/badge/bcryptjs-3.0.3-444?style=flat-square) **bcryptjs** - Password hashing
- ![Decimal.js](https://img.shields.io/badge/Decimal.js-10.4.3-00a98f?style=flat-square) **Decimal.js** - Precise decimal arithmetic for financial calculations
- ![Zod](https://img.shields.io/badge/Zod-3.23.8-3068ad?style=flat-square) **Zod** - TypeScript-first schema validation

### Testing & Quality
- ![Vitest](https://img.shields.io/badge/Vitest-2.1.8-6e9f18?style=flat-square&logo=vitest) **Vitest** - Unit and integration testing framework
- ![Testing Library](https://img.shields.io/badge/Testing_Library-16.1.0-e34c26?style=flat-square) **Testing Library** - React component testing utilities
- ![ESLint](https://img.shields.io/badge/ESLint-8.57.1-4b32c3?style=flat-square&logo=eslint) **ESLint** - Code quality and linting

### DevOps & Infrastructure
- ![Docker](https://img.shields.io/badge/Docker-Compose-2496ed?style=flat-square&logo=docker) **Docker & Docker Compose** - Containerization and orchestration
- ![TypeScript](https://img.shields.io/badge/TypeScript-5.7.2-3178c6?style=flat-square&logo=typescript) **ts-node** - TypeScript execution environment
- ![Autoprefixer](https://img.shields.io/badge/Autoprefixer-10.4.20-dd3735?style=flat-square) **Autoprefixer** - CSS vendor prefixing
- ![PostCSS](https://img.shields.io/badge/PostCSS-8.4.49-dd3012?style=flat-square) **PostCSS** - CSS transformation

### Build & Deployment
- ![npm](https://img.shields.io/badge/npm-Package_Manager-cb3837?style=flat-square&logo=npm) **npm** - JavaScript package manager

---

## 🏗 System Architecture & Design Principles

### 1. Modular Architecture & Clean Layered Separation
The codebase strictly partitions concerns into explicit Frontend, Backend, and Database domains:

```
src/
├── frontend/                      # [FRONTEND LAYER] Pure Presentation & User Interface
│   ├── components/                # Reusable UI widgets (Navbar, BookCards, Feedback)
│   ├── views/                     # Full-Page Presentation Views
│   │   ├── auth/                  # LoginView, RegisterView
│   │   ├── store/                 # CatalogView, BookDetailView
│   │   ├── customer/              # CartView, CheckoutView, LibraryView, ReaderView
│   │   ├── seller/                # SellerDashboardView, SellerOnboardingView, NewBookView
│   │   └── admin/                 # AdminUsersView, ModerationView, FinanceView
│   └── index.ts                   # Frontend Barrel Export
│
├── backend/                       # [BACKEND LAYER] Pure Business Logic & Domain Services
│   ├── modules/                   # Domain Modules (Application & Domain Layers)
│   │   ├── identity/              # Auth, RBAC, Session Cookies, Password Hashing
│   │   ├── sellers/               # Author & Publisher Onboarding, Payout Accounts
│   │   ├── catalog/               # Book Publishing, Metadata, Storage Keys, Search
│   │   ├── moderation/            # Content Review Workflows & Editorial Audit
│   │   ├── cart/                  # Shopping Basket Session Logic
│   │   ├── orders/                # Checkout Snapshots & Platform Commission Splits
│   │   ├── payments/              # Payment Adapters (Chapa, Telebirr, Stripe) & Webhooks
│   │   ├── library/               # Digital Entitlements, Reading Progress & Byte Streaming
│   │   ├── finance/               # Double-Entry Ledger, Payouts & Compensating Refunds
│   │   ├── engagement/            # Verified Purchaser Reviews, Ratings & Wishlists
│   │   └── admin/                 # User Governance, Role Grants & Audit Logs
│   ├── infrastructure/            # MinIO S3 Client, Object Storage & External Adapters
│   └── index.ts                   # Unified Backend Facade
│
├── database/                      # [DATABASE LAYER] Data Access, ORM & Persistence
│   ├── client.ts                  # PostgreSQL Prisma Singleton Client
│   └── index.ts                   # Database Exports & Schema Model Types
│
└── app/                           # [ROUTING LAYER] Thin Next.js App Router Delegates
    ├── (auth)/                    # Thin page wrappers rendering @frontend/views/auth/*
    ├── (customer)/                # Thin page wrappers rendering @frontend/views/customer/*
    ├── (seller)/                  # Thin page wrappers rendering @frontend/views/seller/*
    ├── (store)/                   # Thin page wrappers rendering @frontend/views/store/*
    ├── admin/                     # Thin page wrappers rendering @frontend/views/admin/*
    └── api/                       # Thin REST API Route Handlers delegating to @backend/*
```

### 2. Architectural Boundaries & Layering
Each module implements clean inward dependency direction:
- **Presentation Layer**: Next.js Server Components, Client Components, and HTTP Route Handlers.
- **Application Layer**: Use-case orchestration services (`auth-service.ts`, `catalog-service.ts`, `finance-service.ts`, etc.) managing transactions and audit logging.
- **Domain Layer**: Pure business entities, state machines, and mathematical financial models (`financial-split.ts`, `rbac.ts`, `password.ts`). Business logic is completely decoupled from framework or database specifics.
- **Infrastructure Layer**: PostgreSQL persistence via Prisma ORM, private file storage via MinIO S3 SDK, and payment gateway network adapters.

---

## 🛡 Security & Core Business Invariants

| Domain | Invariant Enforcement |
| :--- | :--- |
| **Financial Calculations** | Zero floating-point arithmetic. All monetary values, exchange rates, and commission percentages use `Decimal.js` with exact `Decimal(12, 2)` or `Decimal(12, 4)` scale. |
| **Financial Ledger** | Strictly append-only. Financial adjustments (refunds, payout fees) are recorded as compensating rows (`REFUND_REVERSAL`, `PAYOUT_DEDUCTION`), never by mutating past sales rows. |
| **Seller Balances** | Payout holding period (7 days) separates `pendingBalance` from `availableBalance` to mitigate fraud and chargeback liabilities. |
| **Protected File Delivery** | Book PDF and EPUB binaries are stored in private, non-public MinIO/S3 buckets. In-browser reading is streamed via authenticated byte-range chunks (`HTTP 206 Partial Content`) verifying digital entitlement. |
| **Content Moderation** | Books uploaded by authors enter `DRAFT` status and must be submitted to the Moderation Queue. Only `PUBLISHED` books appear in the public storefront. |
| **Payment Webhooks** | Processed idempotently. Every provider webhook event is deduplicated via the `payment_webhook_events` table before modifying order states or granting digital library entitlements. |
| **Role-Based Authorization** | Hierarchical RBAC: `CUSTOMER`, `INDIVIDUAL_AUTHOR`, `PUBLISHER`, `CONTENT_MODERATOR`, `FINANCE_MANAGER`, `ADMINISTRATOR`. Deactivating an account immediately purges all active session tokens. |

---

## 👥 Role-Based Access Control (RBAC) & User Responsibilities

The platform implements a strict hierarchical Role-Based Access Control (RBAC) architecture enforced at both the API route handler level and the domain application layer. Sessions are validated on every request via secure HTTP-only cookies (`ebook_session`).

### 1. Summary Matrix of Roles & Permissions

| Permission / Capability | `CUSTOMER` | `AUTHOR` | `PUBLISHER` | `CONTENT_MODERATOR` | `FINANCE_MANAGER` | `ADMINISTRATOR` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Browse & Search Catalog** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Purchase Books & Cart Checkout** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Read Online & Download Purchased Books** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Submit Verified Book Reviews** | ✅ (Purchasers) | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Author Studio Access** | ❌ | ✅ | ✅ | ❌ | ❌ | ✅ |
| **Draft & Upload Book Manuscripts (PDF/EPUB)** | ❌ | ✅ | ✅ | ❌ | ❌ | ✅ |
| **Set Multi-Currency Pricing (ETB/USD)** | ❌ | ✅ | ✅ | ❌ | ❌ | ✅ |
| **Submit Books to Moderation Queue** | ❌ | ✅ | ✅ | ❌ | ❌ | ✅ |
| **Request Royalties / Earnings Payout** | ❌ | ✅ | ✅ | ❌ | ❌ | ✅ |
| **Content Moderation Queue Access** | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| **Approve / Reject / Request Book Changes** | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| **Finance Ledgers & Transaction Audits** | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| **Approve / Disburse Author Payouts** | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| **Issue Compensating Customer Refunds** | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| **User Directory & Account Status Toggle** | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| **Assign Roles & Revoke Privileges** | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| **Inspect System-Wide Audit Logs** | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |

---

### 2. Detailed User Responsibilities by Role

#### 🧑‍💻 1. Customer (`CUSTOMER`)
The standard default role assigned automatically to all newly registered users.
- **Core Responsibilities**:
  - Discover, preview, and purchase digital books across Ethiopian and international categories.
  - Manage personal shopping cart in Ethiopian Birr (`ETB`) or US Dollars (`USD`).
  - Maintain a permanent personal digital library of purchased editions.
  - Read purchased PDF and EPUB books using the authenticated in-browser reader.
  - Download offline copies of entitled manuscripts via short-lived, encrypted presigned URLs.
  - Track reading progress, percentage completed, and page locators across devices.
  - Submit genuine ratings (1–5 stars) and editorial reviews for books they have legitimately purchased.
- **Guardrails & Restrictions**:
  - Cannot access the Author Studio or upload books for sale.
  - Cannot review moderation submissions or access internal financial records.
  - Cannot download books without an active, verified `Entitlement`.
  - Reviews are blocked if the user does not possess verified purchase entitlement for the book.

---

#### ✍️ 2. Individual Author (`AUTHOR`)
Independent writers and creators publishing original literary or technical works.
- **Core Responsibilities**:
  - Complete author onboarding, providing legal name, bio, and verified payout destination (Telebirr, CBE Birr, or Bank Account).
  - Draft new book listings with bibliographic metadata (title, subtitle, language, category).
  - Upload digital assets (JPEG/PNG cover images and PDF/EPUB manuscripts) to private MinIO S3 storage via authenticated presigned URLs.
  - Configure multi-currency pricing tiers (ETB for Ethiopian buyers, USD for diaspora and international readers).
  - Submit draft books to the Content Moderation Queue for editorial review.
  - Revise manuscripts and metadata based on moderator feedback when changes are requested.
  - Monitor sales performance, unit volumes, and net revenue splits (85% royalty rate) in the Author Studio.
  - Request payout disbursements against matured `availableBalance` (cleared after the 7-day fraud/chargeback holding period).
- **Guardrails & Restrictions**:
  - Cannot approve or publish their own books directly into the public catalog.
  - Cannot approve payout disbursements or manipulate ledger balances.
  - Cannot view sales data, financial records, or unpublished drafts of other authors.

---

#### 🏢 3. Publisher (`PUBLISHER`)
Registered publishing houses, university presses, and institutional catalog distributors.
- **Core Responsibilities**:
  - Manage multi-title publishing catalogs under verified business credentials.
  - Provide institutional verification documentation (trade license, tax registration) for high-volume payouts.
  - Bulk publish and manage books under different author names within a unified publishing imprint.
  - Maintain commercial payout bank accounts and track platform commission settlements.
  - Review sales analytics across multiple authors and titles in the Author Studio.
- **Guardrails & Restrictions**:
  - Subject to the same editorial moderation standards as individual authors; all books must pass independent moderation before storefront listing.
  - Restricted from administrative controls, user management, and system configuration.

---

#### 🛡 4. Content Moderator (`CONTENT_MODERATOR`)
Platform editorial gatekeepers responsible for quality assurance and compliance.
- **Core Responsibilities**:
  - Monitor the `/api/moderation/queue` of books submitted by authors and publishers.
  - Claim unassigned book submissions to prevent concurrent conflicting reviews.
  - Inspect book cover imagery, metadata quality, format validity (PDF/EPUB rendering), and sample readability.
  - Ensure submissions adhere to platform guidelines regarding copyright, hate speech, defamation, and quality standards.
  - Issue definitive moderation decisions:
    - **`PUBLISHED`**: Book is approved and instantly becomes discoverable in the public storefront.
    - **`CHANGES_REQUESTED`**: Returns book to author with specific editorial feedback for correction.
    - **`REJECTED`**: Permanently rejects non-compliant or plagiarized submissions.
  - Log immutable editorial notes in `ModerationReview` for audit trails.
- **Guardrails & Restrictions**:
  - Cannot access the financial ledger, initiate refunds, or disburse author payouts.
  - Cannot create, modify, or delete user accounts or alter platform commission rules.
  - Cannot publish unreviewed books or bypass automated moderation claim locks.

---

#### 💼 5. Finance Manager (`FINANCE_MANAGER`)
Financial custodians managing platform liquidity, author disbursements, and transaction dispute resolutions.
- **Core Responsibilities**:
  - Monitor the double-entry append-only `SaleLedgerEntry` recording gross sales, platform commissions (15%), and author net royalties (85%).
  - Inspect seller balance lifecycles, ensuring proper maturation from `pendingBalance` to `availableBalance` after the 7-day liability period.
  - Review withdrawal requests submitted by authors and publishers at `/api/finance/payouts`.
  - Approve and execute payout disbursements through integrated gateways (Telebirr, CBE Birr) or manual banking transfers.
  - Record verified banking transaction reference codes (`providerReference`) upon disbursement.
  - Process customer refund requests, inserting strictly compensating ledger entries (`REFUND_REVERSAL`) to balance accounting sheets without mutating historical records.
  - Automatically revoke buyer entitlements upon confirmed refund completion.
- **Guardrails & Restrictions**:
  - Cannot bypass double-entry ledger rules; all balance adjustments require compensating rows.
  - Cannot review or publish books in the moderation queue.
  - Cannot deactivate user accounts or modify platform administrator roles.

---

#### ⚡ 6. System Administrator (`ADMINISTRATOR`)
Superusers with full governance, compliance oversight, and operational authority over the platform.
- **Core Responsibilities**:
  - Complete operational superuser access: encompasses all privileges of `CONTENT_MODERATOR`, `FINANCE_MANAGER`, `AUTHOR`, and `CUSTOMER`.
  - User Lifecycle Governance: Inspect the complete user directory (`/api/admin/users`) with real-time status and role filtering.
  - Account State Management: Instantly activate or deactivate delinquent accounts; deactivation automatically purges all active session tokens from Redis/DB.
  - Role Delegation: Grant or revoke elevated staff roles (`CONTENT_MODERATOR`, `FINANCE_MANAGER`, `AUTHOR`, `PUBLISHER`).
  - Commission Rule Management: Configure and update default global platform commission percentages (e.g. 15.00%).
  - Compliance & Security Auditing: Inspect system-wide `AuditLog` events tracking all sensitive actions (role assignments, status toggles, moderation outcomes, payouts).
- **Guardrails & Restrictions**:
  - Cannot perform destructive deletions of financial ledger rows (append-only ledger constraint is enforced at database schema and ORM levels).
  - All administrative actions are permanently recorded in the immutable audit log table with actor ID, IP address, and payload snapshots.

---

### 3. Default Seeded Credentials for Testing

| Role | Email | Password | Access Area |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@ebookmarketplace.com` | `AdminPassword2026!` | Admin Console ([`/admin/users`](http://localhost:9300/admin/users)) |
| **Publisher / Author** | `publisher@ethiobooks.com` | `Publisher2026!` | Author Studio ([`/seller/dashboard`](http://localhost:9300/seller/dashboard)) |
| **Customer (Reader)** | Self-register at [`/auth/register`](http://localhost:9300/auth/register) | Defined at registration | Public Storefront & Library ([`/library`](http://localhost:9300/library)) |

---

## 💳 Payment Architecture & Financial Splits

### Double-Entry Financial Splitting
When an order with one or more digital books is paid:
1. The system snapshots each book's price and active commission rule rate (e.g. 15%).
2. The transaction splits the gross revenue into:
   - **Platform Commission** (15%): Credited to the platform revenue ledger.
   - **Seller Net Earnings** (85%): Credited to the author's `pendingBalance`.
3. An active `Entitlement` is granted to the buyer for perpetual reading and downloading.

```
       Customer Checkout
              │
              ▼
    [Payment Gateway Webhook]
              │
     ┌────────┴────────┐
     ▼                 ▼
[Order: COMPLETED] [Entitlement: ACTIVE]
     │
     ▼
[Financial Ledger (sale_ledger)]
  ├─ PLATFORM_COMMISSION  (15%)
  └─ SELLER_NET_EARNING   (85%) ──> [Seller: pendingBalance += Net]
```

### Supported Payment Adapters
The payment engine uses a modular adapter design (`IPaymentProvider`):
- **Chapa**: Ethiopian Birr (`ETB`) cards, mobile wallets, and QR payments.
- **Telebirr / CBE Birr**: Domestic Ethiopian mobile money integrations.
- **Stripe**: International credit card processing in `USD`, `EUR`, and global currencies.
- **Manual / Sandbox**: Deterministic test simulator with verified reference tokens.

---

## 🗄 Database Schema (Prisma ORM)

The relational schema is defined in `prisma/schema.prisma` with 20 models and 8 enums:

- **Identity**: `User`, `Role`, `UserRole`, `Session`, `PasswordResetToken`
- **Sellers**: `SellerProfile`, `SellerPayoutAccount`
- **Catalog**: `Category`, `Book`, `BookFile`, `BookPrice`, `BookCategory`
- **Moderation**: `ModerationReview`, `CommissionRule`
- **Commerce**: `Cart`, `CartItem`, `Order`, `OrderItem`
- **Payments & Ledger**: `Payment`, `PaymentWebhookEvent`, `SaleLedgerEntry`, `SellerPayout`
- **Customer Experience**: `Entitlement`, `ReadingProgress`, `Bookmark`, `Review`, `WishlistItem`
- **Security & Governance**: `AuditLog`

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js**: v18.17+ or v20+ (Node v24 supported)
- **Docker & Docker Compose**: v2.20+
- **Git**

### 2. Configure Environment
Create a `.env` file from the template:
```bash
cp .env.example .env
```

Ensure the database URL matches the Docker port mapping (`9432`):
```env
DATABASE_URL="postgresql://postgres:postgres_secure_pass@127.0.0.1:9432/ebook_marketplace?schema=public"
STORAGE_ENDPOINT="127.0.0.1"
STORAGE_PORT=9000
STORAGE_ACCESS_KEY="minio_admin"
STORAGE_SECRET_KEY="minio_secret_secure"
STORAGE_BUCKET="ebook-files"
STORAGE_USE_SSL="false"
SESSION_SECRET="production_super_secret_session_key_32_chars_min"
DEFAULT_COMMISSION_RATE="0.1500"
```

### 3. Start Local Infrastructure
Run the containerized services:
```bash
docker compose up -d
```
Service endpoints:
- **PostgreSQL 16**: `127.0.0.1:9432`
- **MinIO S3 API**: `http://localhost:9000`
- **MinIO Web Console**: `http://localhost:9001` (`minio_admin` / `minio_secret_secure`)
- **Redis 7**: `127.0.0.1:6379`

### 4. Install Dependencies & Initialize Database
```bash
npm install
npx prisma migrate dev
npm run prisma:seed
```

### 5. Run the Test Suite
The project includes comprehensive unit and integration test coverage across all domain services:
```bash
npm test
```
**Test Results**: 14 test suites passed, 55 tests passed (100% passing).

### 6. Run Next.js Production Build
```bash
npm run build
npm start
```
The application compiles 45 distinct static and server-rendered routes with strict type safety and zero linting warnings.

---

## 📡 API Directory

### Authentication & Identity
- `POST /api/auth/register` - Create a new user account with hashed credentials.
- `POST /api/auth/login` - Authenticate credentials and issue session token cookie.
- `POST /api/auth/logout` - Revoke current session token.
- `GET /api/auth/me` - Retrieve authenticated user profile and roles.

### Seller Management
- `POST /api/sellers/onboard` - Register as an author or publisher with business details.
- `GET /api/sellers/profile` - Fetch seller profile, verification status, and tier.
- `POST /api/sellers/payout-accounts` - Register a Telebirr, CBE, or bank payout destination.
- `GET /api/sellers/dashboard` - Get sales totals, net revenue, pending balance, and book count.

### Book Catalog & Object Storage
- `POST /api/catalog/upload-url` - Generate presigned S3 upload URL for covers and manuscripts.
- `POST /api/catalog/books` - Draft a new book listing with multi-currency pricing.
- `POST /api/catalog/books/:id/files` - Attach uploaded PDF/EPUB binaries with checksums.
- `POST /api/catalog/books/:id/submit` - Transition draft book to `PENDING_REVIEW` in moderation queue.
- `GET /api/catalog/search` - Public storefront discovery with category, language, price, and format filters.
- `GET /api/catalog/books/slug/:slug` - SEO-friendly public book detail page.

### Content Moderation
- `GET /api/moderation/queue` - Moderator queue of submitted books.
- `POST /api/moderation/review` - Claim, approve, reject, or request changes on submissions.
- `GET /api/moderation/history/:bookId` - Editorial moderation notes and historical decisions.

### Shopping Cart & Checkout
- `GET /api/cart` - View active cart items and price totals in selected currency.
- `POST /api/cart/items` - Add digital book to cart.
- `DELETE /api/cart/items/:bookId` - Remove book from cart.
- `POST /api/orders/checkout` - Create order with price snapshots and commission calculations.
- `GET /api/orders/:id` - Fetch order status and payment breakdown.

### Payments & Webhooks
- `POST /api/payments/initialize` - Initiate payment transaction with chosen gateway adapter.
- `POST /api/webhooks/payment/chapa` - Idempotent webhook handler for Chapa payments.
- `POST /api/webhooks/payment/manual` - Sandbox payment webhook handler for testing.

### Digital Library & Streaming
- `GET /api/library` - Retrieve purchased books with digital entitlements.
- `GET /api/books/:id/stream` - Authenticated `HTTP 206` chunked byte-range reader stream.
- `GET /api/books/:id/download` - Generate short-lived presigned download URL for entitlement holders.
- `POST /api/library/progress` - Save reading progress, page offsets, and bookmarks.

### Finance, Ledger & Payouts
- `POST /api/finance/payouts/request` - Seller submits withdrawal request against available balance.
- `GET /api/finance/payouts` - List pending and disbursed payout batches.
- `POST /api/finance/payouts/:id/approve` - Finance manager approves payout with transaction reference.
- `POST /api/finance/refunds` - Process order refund, insert compensating ledger rows, and revoke entitlement.
- `GET /api/finance/ledger` - Query immutable double-entry sale and fee ledger.

### Administration & Governance
- `GET /api/admin/users` - User directory with search, filtering, and role breakdown.
- `PUT /api/admin/users/:id/status` - Deactivate/activate user and revoke all active sessions.
- `POST /api/admin/users/:id/roles` - Assign administrative and staff roles (`CONTENT_MODERATOR`, `FINANCE_MANAGER`).
- `GET /api/admin/audit-logs` - System audit log inspection for compliance and governance.

---

## 🧪 Testing Strategy

The test suite covers every tier of the application using Vitest:
- **Unit Tests**:
  - `tests/unit/password.test.ts` (Bcrypt hashing, password complexity verification)
  - `tests/unit/rbac.test.ts` (Role hierarchy, permission evaluation)
  - `tests/unit/financial-split.test.ts` (Exact 15% commission splitting, multi-item rounding)
- **Integration Tests**:
  - `tests/integration/auth-service.test.ts` (Registration, login, duplicate email rejection)
  - `tests/integration/seller-service.test.ts` (Onboarding, payout registration, dashboard analytics)
  - `tests/integration/catalog-service.test.ts` (Book drafts, S3 storage keys, review submission)
  - `tests/integration/moderation-service.test.ts` (Claiming review, editorial approval, rejection feedback)
  - `tests/integration/discovery-service.test.ts` (Published book filtering, keyword search, slug resolution)
  - `tests/integration/cart-and-orders.test.ts` (Cart mutations, order checkout, snapshot persistence)
  - `tests/integration/payment-and-entitlement.test.ts` (Webhook idempotency, entitlement provisioning)
  - `tests/integration/library-service.test.ts` (Entitlement verification, reading progress tracking)
  - `tests/integration/finance-service.test.ts` (Payout workflows, balance deduction, refund reversals)
  - `tests/integration/engagement-service.test.ts` (Verified buyer reviews, rating recalculation)
  - `tests/integration/admin-service.test.ts` (User lifecycle, session revocation, role delegation)

---

## 📜 License
This project is open-source and available under the [MIT License](LICENSE).
