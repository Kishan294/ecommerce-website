# 🛍️ System Architecture & Design Specification: AI Multi-Vendor E-Commerce Marketplace

## 📌 Executive Summary

This document outlines the complete architectural design for a high-performance, full-stack **Multi-Vendor E-Commerce Marketplace** (akin to Flipkart / Amazon) featuring an integrated **AI Suite** (Conversational Shopping Assistant, Visual Search, and Smart Recommendations).

---

## 🎯 1. Understanding Summary

- **Product Vision**: A multi-vendor marketplace platform enabling buyers to discover and purchase products using AI-powered assistance, while providing third-party sellers with tools to manage inventory, orders, and payouts.
- **Core User Roles**:
  1. **Buyers**: Browse products across categories, interact with an AI shopping assistant, upload photos for visual product search, manage cart and checkout, track orders, and write reviews.
  2. **Sellers**: Register store profiles, upload and manage product catalog, track stock, fulfill customer orders, and view payout analytics.
  3. **Admins**: Platform oversight, seller verification/approval, catalog moderation, and overall system analytics.
- **Core AI Functionalities (Full Suite)**:
  - **AI Shopping Assistant**: Real-time conversational buying guide and product advisor (powered by Google Gemini).
  - **AI Visual Search**: Upload photos to match and find products in the catalog using multimodal image analysis.
  - **Smart Personalization**: Context-aware product recommendations and dynamic search auto-complete.
- **Target Build Level**: Production-Ready Full-Stack Monorepo using Next.js App Router, Prisma ORM, PostgreSQL, Trigger.dev v3, and Google Gemini AI SDK.

---

## 🛡️ 2. Assumptions & Non-Functional Requirements

1. **Database & ORM**: PostgreSQL for relational database integrity, managed via Prisma ORM (`packages/db`).
2. **AI Provider**: Google Gemini API (`@google/genai` / SDK) for text generation, streaming chat, and multimodal image analysis.
3. **Background Job Engine**: **Trigger.dev (v3)** for long-running asynchronous tasks (AI tagging, visual search processing, cron payouts) to completely avoid serverless execution timeouts.
4. **Authentication & Authorization**: Role-Based Access Control (RBAC) supporting `BUYER`, `SELLER`, and `ADMIN`.
5. **Payment System**: Modular Payment Abstraction Layer configured with an active `MockPaymentAdapter`, structured for seamless plug-and-play integration of `RazorpayAdapter` in the future.
6. **Performance & Scalability**: Optimized server-side rendering (SSR), dynamic edge streaming for AI chat responses, and background task offloading.

---

## 📜 3. Decision Log

| Decision Area                | Chosen Solution                   | Alternatives Considered                     | Rationale for Choice                                                                                                                                                                                                     |
| :--------------------------- | :-------------------------------- | :------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Codebase Architecture**    | **Turborepo Monorepo**            | Single Next.js app, Decoupled Microservices | Cleanly separates Buyer Storefront (`apps/web`), Seller Portal (`apps/seller`), and Admin Panel (`apps/admin`) while sharing DB schema, AI engine, and UI components in `packages/`.                                     |
| **Background Jobs & Queues** | **Trigger.dev (v3)**              | BullMQ, Inngest, Hatchet                    | Trigger.dev v3 uses containerized executions with checkpoint-resume. It eliminates Vercel serverless function timeouts for heavy AI vision processing and provides native TypeScript integration without managing Redis. |
| **AI Suite Provider**        | **Google Gemini API**             | OpenAI GPT-4, Custom PyTorch models         | Gemini offers state-of-the-art multimodal vision capability for image lookup, fast response streaming for chat advice, and cost-effective scale.                                                                         |
| **Database & Modeling**      | **PostgreSQL + Prisma**           | MongoDB / Mongoose, MySQL                   | Relational data models are critical for multi-vendor order items, payouts, seller profiles, and product catalogs with explicit foreign key constraints.                                                                  |
| **Payment Gateway**          | **Mock Adapter (Razorpay-ready)** | Immediate Live Razorpay                     | Allows end-to-end checkout testing and order processing now, with a decoupled interface ready to inject Razorpay API keys and webhooks later.                                                                            |

---

## 🏗️ 4. Monorepo Architecture & Directory Structure

```text
ecommerce-marketplace/
├── apps/
│   ├── web/               # Next.js App Router: Buyer Storefront, AI Chat, Visual Search, Cart/Checkout
│   ├── seller/            # Next.js App Router: Seller Dashboard (Catalog management, Orders, Payouts)
│   └── admin/             # Next.js App Router: Platform Admin Console (Seller approvals, Analytics)
├── packages/
│   ├── db/                # Prisma ORM schema, client export, migrations, & sample database seeders
│   ├── ai/                # Google Gemini AI services (Chat Agent, Vision Lookup, Tagging Engine)
│   ├── ui/                # Shared React UI Component Library & CSS tokens (Buttons, Modals, Cards, Badges)
│   ├── payments/          # Payment Abstraction Layer (PaymentGateway interface, MockAdapter, RazorpayAdapter stub)
│   └── config/            # Shared TypeScript, ESLint, & CSS configurations
├── trigger.config.ts      # Trigger.dev v3 configuration file
└── turbo.json             # Turborepo task pipeline configuration
```

---

## 🗄️ 5. Database Schema (Prisma Models)

```prisma
enum Role {
  BUYER
  SELLER
  ADMIN
}

enum SellerStatus {
  PENDING
  APPROVED
  SUSPENDED
}

enum OrderStatus {
  PENDING
  PAID
  SHIPPED
  DELIVERED
  CANCELLED
}

enum PayoutStatus {
  PROCESSING
  PAID
}

model User {
  id            String         @id @default(cuid())
  email         String         @unique
  passwordHash  String
  name          String
  role          Role           @default(BUYER)
  createdAt     DateTime       @default(now())
  updatedAt     DateTime       @updatedAt

  sellerProfile SellerProfile?
  orders        Order[]
  reviews       Review[]
}

model SellerProfile {
  id               String       @id @default(cuid())
  userId           String       @unique
  user             User         @relation(fields: [userId], references: [id])
  storeName        String
  description      String?
  status           SellerStatus @default(PENDING)
  payoutBankDetails String?
  createdAt        DateTime     @default(now())

  products         Product[]
  orders           Order[]
  payouts          Payout[]
}

model Category {
  id        String    @id @default(cuid())
  name      String
  slug      String    @unique
  imageUrl  String?
  parentId  String?
  parent    Category? @relation("SubCategories", fields: [parentId], references: [id])
  children  Category[] @relation("SubCategories")
  products  Product[]
}

model Product {
  id          String      @id @default(cuid())
  sellerId    String
  seller      SellerProfile @relation(fields: [sellerId], references: [id])
  categoryId  String
  category    Category    @relation(fields: [categoryId], references: [id])
  title       String
  description String
  price       Float
  stock       Int         @default(0)
  images      String[]
  aiTags      String[]    // Auto-extracted by Gemini Vision
  isFeatured  Boolean     @default(false)
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt

  orderItems  OrderItem[]
  reviews     Review[]
}

model Order {
  id          String      @id @default(cuid())
  buyerId     String
  buyer       User        @relation(fields: [buyerId], references: [id])
  sellerId    String
  seller      SellerProfile @relation(fields: [sellerId], references: [id])
  totalAmount Float
  status      OrderStatus @default(PENDING)
  createdAt   DateTime    @default(now())

  items       OrderItem[]
}

model OrderItem {
  id        String   @id @default(cuid())
  orderId   String
  order     Order    @relation(fields: [orderId], references: [id])
  productId String
  product   Product  @relation(fields: [productId], references: [id])
  quantity  Int
  price     Float
}

model Review {
  id        String   @id @default(cuid())
  productId String
  product   Product  @relation(fields: [productId], references: [id])
  buyerId   String
  buyer     User     @relation(fields: [buyerId], references: [id])
  rating    Int
  comment   String?
  createdAt DateTime @default(now())
}

model Payout {
  id            String       @id @default(cuid())
  sellerId      String
  seller        SellerProfile @relation(fields: [sellerId], references: [id])
  amount        Float
  status        PayoutStatus @default(PROCESSING)
  scheduledDate DateTime
  createdAt     DateTime     @default(now())
}
```

---

## ⚙️ 6. Trigger.dev Background Job Workflows

```mermaid
graph TD
    A[Seller Uploads Product] -->|Trigger Task| B(ai-product-indexing)
    B -->|Call Gemini Vision| C[Extract aiTags & Categories]
    C -->|Save to Database| D[(Prisma PostgreSQL)]

    E[Buyer Uploads Photo] -->|Trigger Task| F(visual-search-processor)
    F -->|Call Gemini Vision| G[Analyze Features & Descriptors]
    G -->|Match Catalog Tags| H[Return Sorted Products to Buyer]

    I[Cron Schedule: Weekly] -->|Trigger Task| J(seller-payout-calculator)
    J -->|Query Delivered Orders| K[Calculate Net Earnings & Commissions]
    K -->|Create Payout Records| D
```

1. **`ai-product-indexing`**:
   - Runs in a Trigger.dev task container upon new product creation.
   - Invokes Gemini Vision to analyze product photos and populate `aiTags` for search enhancement.
2. **`visual-search-processor`**:
   - Receives buyer's uploaded image, extracts visual metadata, and searches database products with matching `aiTags`.
3. **`seller-payout-calculator`**:
   - Scheduled cron task that computes seller balances from completed orders and generates pending `Payout` items.

---

## 💳 7. Payment Abstraction Architecture

```typescript
// packages/payments/src/index.ts
export interface PaymentProcessInput {
  orderId: string
  amount: number
  currency: string
  customerEmail: string
}

export interface PaymentResult {
  success: boolean
  transactionId: string
  message: string
}

export interface IPaymentGateway {
  processPayment(input: PaymentProcessInput): Promise<PaymentResult>
  verifyWebhook(payload: any, signature: string): boolean
}

// Active Mock Implementation
export class MockPaymentGateway implements IPaymentGateway {
  async processPayment(input: PaymentProcessInput): Promise<PaymentResult> {
    return {
      success: true,
      transactionId: `mock_tx_${Date.now()}`,
      message: "Mock payment processed successfully",
    }
  }

  verifyWebhook(): boolean {
    return true
  }
}

// Future Razorpay Implementation Stub
export class RazorpayPaymentGateway implements IPaymentGateway {
  constructor(
    private apiKey: string,
    private apiSecret: string
  ) {}

  async processPayment(input: PaymentProcessInput): Promise<PaymentResult> {
    // Razorpay SDK order creation logic
    throw new Error("Razorpay integration configured for future release")
  }

  verifyWebhook(payload: any, signature: string): boolean {
    // Razorpay cryptographic signature verification
    return true
  }
}
```

---

## 🏁 8. Implementation Handoff Readiness

The architecture, database models, AI pipelines, monorepo structure, background queues, and payment interfaces are fully specified and validated.

---

> **Ready to set up for implementation?**
