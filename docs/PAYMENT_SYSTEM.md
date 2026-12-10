# Payment System Documentation

## Overview

The E-Book Marketplace implements a **modular, adapter-based payment system** supporting multiple payment providers with a common interface. The system ensures financial integrity through double-entry ledger accounting and idempotent webhook processing.

---

## Architecture

### Strategy Pattern Implementation

```
PaymentService (Orchestrator)
    ↓
    ├─→ ManualTestAdapter (Development/Testing)
    │   └─→ Simulates payment flows without actual charges
    │
    ├─→ ChapaAdapter (Ethiopian Birr)
    │   └─→ Real payment processing via Chapa API
    │
    ├─→ TelebirrAdapter (Future)
    │   └─→ Mobile money integration
    │
    └─→ StripeAdapter (Future)
        └─→ International credit cards
```

### Design Principles

1. **Separation of Concerns**: Each provider is a self-contained adapter
2. **Extensibility**: New providers added without modifying core logic
3. **Type Safety**: Interface-based contracts with TypeScript
4. **Financial Precision**: All amounts use `Decimal.js` (never `number`)
5. **Idempotency**: Webhook events deduplicated by `eventId`

---

## Core Components

### IPaymentProviderAdapter Interface

```typescript
export interface IPaymentProviderAdapter {
  readonly provider: PaymentProvider;

  initializePayment(params: InitializePaymentParams): Promise<InitializePaymentResult>;

  verifyWebhook(
    headers: Record<string, string>,
    rawPayload: string | Record<string, any>
  ): Promise<WebhookVerificationResult>;
}
```

### Required Methods

#### 1. `initializePayment(params)`

**Purpose**: Create a payment session and return redirect URL

**Input**:
```typescript
{
  orderId: string;              // Order UUID
  orderNumber: string;          // Human-readable order #
  amount: Decimal;              // Order total (precise decimal)
  currency: string;             // 'ETB' or 'USD'
  customerEmail: string;        // For payment receipts
  customerName: string;         // Display name
  returnUrl: string;            // Redirect after payment
}
```

**Output**:
```typescript
{
  providerReference: string;    // Unique payment reference
  redirectUrl: string;          // URL to send customer to
}
```

**Responsibilities**:
- Generate unique payment reference
- Create payment session with provider (if real provider)
- Return redirect URL for customer checkout

#### 2. `verifyWebhook(headers, rawPayload)`

**Purpose**: Verify webhook authenticity and extract payment result

**Input**:
```typescript
headers: Record<string, string>  // HTTP headers (for signature verification)
rawPayload: string | Record      // Webhook payload (JSON or object)
```

**Output**:
```typescript
{
  eventId: string;              // Unique event identifier (for idempotency)
  eventType: string;            // 'payment.completed', 'payment.failed', etc.
  orderId: string;              // Order this payment is for
  providerReference: string;    // Payment reference from provider
  amount: Decimal;              // Amount paid
  currency: string;             // Currency code
  isSuccess: boolean;           // Payment succeeded?
  metadata?: Record<string, any>; // Additional data
}
```

**Responsibilities**:
- Verify webhook signature (if applicable)
- Extract payment result from webhook data
- Map provider fields to standard interface
- Throw error on invalid/tampered webhook

---

## Payment Flow

### Complete Checkout → Payment → Settlement Flow

```
1. Customer Checkout
   └─→ Order created with PENDING status
   └─→ Order items with price snapshots and commission rates

2. Initialize Payment
   └─→ Client calls POST /api/payments/initialize
   └─→ PaymentService.initializeCheckout()
   └─→ Retrieves appropriate adapter (ManualTest or Chapa)
   └─→ Adapter.initializePayment() → returns redirectUrl
   └─→ Payment record created with INITIATED status
   └─→ Customer redirected to payment gateway

3. Payment Processing (at Payment Provider)
   └─→ Customer completes payment at Chapa/gateway
   └─→ Provider processes transaction
   └─→ Charges payment amount
   └─→ Triggers webhook callback

4. Webhook Processing (Idempotent)
   └─→ Webhook arrives at /api/webhooks/payment/{provider}
   └─→ PaymentService.processWebhook()
   └─→ Adapter.verifyWebhook() → validates signature
   └─→ Check idempotency: has eventId been processed?
   │   ├─→ If YES: Return "duplicate", skip processing
   │   └─→ If NO: Continue to settlement
   │
   └─→ ATOMIC TRANSACTION:
       ├─→ Record webhook event as "processed"
       ├─→ Update Payment record to SUCCEEDED
       ├─→ Update Order status to COMPLETED
       ├─→ For each order item:
       │   ├─→ Create PLATFORM_COMMISSION ledger entry (-15%)
       │   ├─→ Create SELLER_NET_EARNING ledger entry (+85%)
       │   ├─→ Credit seller's pendingBalance
       │   ├─→ Update seller's lifetimeEarnings
       │   └─→ Create/activate Entitlement for customer
       │
       └─→ Return settlement result
```

---

## Adapters

### 1. ManualTestAdapter (Development)

**Location**: `src/backend/modules/payments/infrastructure/adapters/manual.adapter.ts`

**Purpose**: Simulate payment flows for testing without real charges

**Features**:
- ✅ Generates cryptographically secure reference IDs
- ✅ Always simulates successful payment
- ✅ Idempotent webhook processing
- ✅ No external API calls

**Usage**:
```typescript
// In tests or development
const result = await paymentService.initializeCheckout({
  orderId: "ord_123",
  userId: "user_456",
  provider: PaymentProvider.MANUAL_TEST,
});

// Redirect would be: /checkout/ord_123/complete?payment_ref=MANUAL-abc123&status=success

// Later, simulate webhook:
await paymentService.processWebhook(
  PaymentProvider.MANUAL_TEST,
  {},
  {
    eventId: "evt_test_789",
    orderId: "ord_123",
    amount: 500,
    currency: "ETB",
  }
);
```

**Security**:
- No production usage (can be guarded with environment check)
- No real charges
- For testing only

---

### 2. ChapaAdapter (Production)

**Location**: `src/backend/modules/payments/infrastructure/adapters/chapa.adapter.ts`

**Purpose**: Process real payments via Chapa gateway (Ethiopian Birr)

**Features**:
- ✅ Real API integration with Chapa
- ✅ HMAC-SHA256 webhook signature verification
- ✅ Production + sandbox fallback
- ✅ Decimal precision for amounts
- ✅ Comprehensive error handling

**Configuration**:
```env
CHAPA_SECRET_KEY=your-chapa-secret-key
CHAPA_WEBHOOK_SECRET=your-webhook-secret
NODE_ENV=production  # Triggers real API calls
```

**Flow**:

1. **Initialize**:
   ```typescript
   POST /api/payments/initialize
   {
     orderId: "ord_123",
     provider: "CHAPA"
   }
   
   // Returns: { redirectUrl: "https://checkout.chapa.co/..." }
   ```

2. **Customer Pays**: Navigates to Chapa checkout

3. **Webhook Callback**:
   ```
   POST /api/webhooks/payment/chapa
   Headers: {
     "x-chapa-signature": "hmac-sha256-signature"
   }
   Body: {
     "event": "charge.success",
     "tx_ref": "CHAPA-ORD-123-1234567890",
     "amount": "500.00",
     "currency": "ETB",
     "status": "success"
   }
   ```

4. **Verification**:
   - HMAC signature validated
   - EventId checked for idempotency
   - Ledger settled atomically

**Security**:
- ✅ HMAC-SHA256 signature verification
- ✅ Environment-based secret management
- ✅ Idempotency protection
- ✅ Atomic transactions

---

## Financial Ledger

### Double-Entry Accounting

Every successful payment creates exactly **2 immutable ledger entries** per order item:

#### Example: 500 ETB sale at 15% platform commission

```
Order Item: "Advanced Python"
Price: 500.00 ETB
Commission Rate: 15%
Seller: Author (sellerProfileId: "seller_123")

Ledger Entry 1 (PLATFORM_COMMISSION):
  - Type: PLATFORM_COMMISSION
  - Amount: -75.00 ETB
  - Description: "Platform commission (15.00%) for 'Advanced Python'"
  - Seller: "seller_123"

Ledger Entry 2 (SELLER_NET_EARNING):
  - Type: SELLER_NET_EARNING
  - Amount: +425.00 ETB
  - Description: "Net earnings for book 'Advanced Python'"
  - Seller: "seller_123"
```

### Seller Balance Lifecycle

1. **Pending Balance** (0-7 days):
   - Newly credited earnings
   - Chargeback window
   - Not withdrawable

2. **Available Balance** (7+ days):
   - Mature earnings
   - Chargeback period expired
   - Withdrawable via /api/finance/payouts/request

3. **On Payout**:
   - Finance manager approves
   - Seller receives funds
   - Ledger records payout transaction

---

## Idempotency & Webhook Deduplication

### Problem Solved

Webhooks can arrive multiple times due to:
- Network retries
- Provider resending on timeout
- Duplicate events

Without idempotency: **Duplicate ledger entries, double-charging sellers**

### Solution: EventId-Based Deduplication

```typescript
// 1. Store webhook event with unique eventId
await tx.paymentWebhookEvent.upsert({
  where: { eventId: "evt_chapa_123" },  // ← Unique key
  update: {
    processed: true,
    processedAt: new Date(),
  },
  create: {
    eventId: "evt_chapa_123",
    provider: "CHAPA",
    processed: true,
    processedAt: new Date(),
  },
});

// 2. On webhook replay with same eventId:
const existingEvent = await prisma.paymentWebhookEvent.findUnique({
  where: { eventId: "evt_chapa_123" },
});

if (existingEvent && existingEvent.processed) {
  return { status: "duplicate", eventId };  // ← Skip settlement
}

// 3. Result: Ledger entries created only ONCE
```

### Testing Idempotency

```typescript
it("prevents duplicate ledger entries on webhook replay", async () => {
  // First webhook
  await paymentService.processWebhook(CHAPA, {}, {
    eventId: "evt_123",
    orderId: "ord_abc",
    amount: 500,
  });
  
  const ledger1 = await prisma.saleLedger.findMany({ where: { orderId: "ord_abc" } });
  expect(ledger1).toHaveLength(2);  // 2 entries
  
  // Replay same webhook
  await paymentService.processWebhook(CHAPA, {}, {
    eventId: "evt_123",  // ← Same eventId
    orderId: "ord_abc",
    amount: 500,
  });
  
  const ledger2 = await prisma.saleLedger.findMany({ where: { orderId: "ord_abc" } });
  expect(ledger2).toHaveLength(2);  // Still 2, NOT 4
});
```

---

## Error Handling

### Payment Validation

```typescript
// Order Status Check
if (order.status !== OrderStatus.PENDING) {
  throw AppError.badRequest(
    `Cannot initiate payment for order in status ${order.status}`
  );
}

// Amount Verification (Webhook)
if (new Decimal(order.totalAmount).toFixed(2) !== 
    verification.amount.toFixed(2)) {
  throw AppError.badRequest(
    `Amount mismatch: expected ${order.totalAmount}, received ${verification.amount}`
  );
}

// Signature Verification (Chapa)
if (signature !== expectedSignature) {
  throw new Error("Invalid Chapa webhook signature");
}
```

### Failure Modes

| Scenario | Behavior | Recovery |
|----------|----------|----------|
| Order not found | 404 error thrown | Customer retries checkout |
| Wrong amount | 400 error thrown | Webhook rejected, payment not settled |
| Invalid signature | 400 error thrown | Webhook rejected, security intact |
| Duplicate eventId | Returns "duplicate" | Silently ignored, no duplicates |
| DB transaction fails | Error thrown, rollback | Webhook can be retried |

---

## Testing

### Unit Tests

Located in: `tests/integration/payment-and-entitlement.test.ts`

**Coverage**:
- ✅ Checkout initialization
- ✅ Payment record creation
- ✅ Webhook processing
- ✅ Ledger settlement
- ✅ Entitlement provisioning
- ✅ Idempotency verification
- ✅ Duplicate webhook handling

**Run Tests**:
```bash
npm test payment-and-entitlement.test.ts
```

### Manual Testing

**Initialize Payment (ManualTest)**:
```bash
curl -X POST http://localhost:3000/api/payments/initialize \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "ord_test_123",
    "provider": "MANUAL_TEST"
  }'

# Response:
{
  "paymentId": "pay_xyz",
  "providerReference": "MANUAL-abc123def456",
  "redirectUrl": "http://localhost:3000/checkout/ord_test_123/complete?payment_ref=MANUAL-abc123def456&status=success"
}
```

**Simulate Webhook**:
```bash
curl -X POST http://localhost:3000/api/webhooks/payment/manual \
  -H "Content-Type: application/json" \
  -d '{
    "eventId": "evt_manual_789",
    "orderId": "ord_test_123",
    "amount": 500,
    "currency": "ETB",
    "providerReference": "MANUAL-abc123def456"
  }'

# Response:
{
  "status": "settled",
  "orderId": "ord_test_123",
  "orderNumber": "ORD-00001"
}
```

---

## Extending the System

### Adding a New Payment Provider

**Step 1: Create Adapter**
```typescript
// src/backend/modules/payments/infrastructure/adapters/newprovider.adapter.ts

export class NewProviderAdapter implements IPaymentProviderAdapter {
  readonly provider = PaymentProvider.NEW_PROVIDER;

  async initializePayment(params: InitializePaymentParams): Promise<InitializePaymentResult> {
    // 1. Call provider API
    // 2. Return providerReference and redirectUrl
  }

  async verifyWebhook(
    headers: Record<string, string>,
    payload: any
  ): Promise<WebhookVerificationResult> {
    // 1. Verify webhook signature
    // 2. Extract payment result
    // 3. Return WebhookVerificationResult
  }
}
```

**Step 2: Register Adapter**
```typescript
// In PaymentService constructor
constructor() {
  this.registerAdapter(new ManualTestAdapter());
  this.registerAdapter(new ChapaAdapter());
  this.registerAdapter(new NewProviderAdapter());  // ← Add here
}
```

**Step 3: Add Prisma Enum**
```prisma
// prisma/schema.prisma
enum PaymentProvider {
  MANUAL_TEST
  CHAPA
  NEW_PROVIDER  // ← Add enum value
}
```

**Step 4: Create Webhook Route**
```typescript
// src/app/api/webhooks/payment/newprovider/route.ts
export async function POST(req: NextRequest) {
  const body = await req.json();
  const headers = Object.fromEntries(req.headers);
  
  const result = await paymentService.processWebhook(
    PaymentProvider.NEW_PROVIDER,
    headers,
    body
  );
  
  return NextResponse.json(result, { status: 200 });
}
```

---

## Security Checklist

- ✅ All amounts use `Decimal.js` (no floating-point)
- ✅ Webhook signatures verified (Chapa: HMAC-SHA256)
- ✅ Idempotency keys prevent duplicate processing
- ✅ Atomic transactions ensure consistency
- ✅ Ledger is append-only (no mutations)
- ✅ Order amount verified against payment amount
- ✅ Customer authorization checked (userId match)
- ✅ Secrets managed via environment variables
- ✅ Error messages don't leak sensitive data

---

## Troubleshooting

### "Order not found"
- Verify orderId is correct UUID
- Check order exists in database
- Ensure order status is PENDING

### "Amount mismatch"
- Webhook amount must exactly match order total
- Check decimal precision (500.00 vs 500)
- Verify no price changes occurred

### "Invalid signature"
- Verify webhook secret is correct
- Check webhook_secret in environment
- Ensure webhook payload wasn't modified

### "Payment already settled"
- Order status is already COMPLETED
- Try retrieving order to verify status
- Webhook was likely already processed

---

## Related Documentation

- [Order System](./ORDERS.md)
- [Ledger & Finance](./FINANCE.md)
- [API Reference](./API.md)
- [Testing Guide](./TESTING.md)
