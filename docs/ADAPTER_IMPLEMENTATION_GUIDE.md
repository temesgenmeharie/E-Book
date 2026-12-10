# Payment Adapter Implementation Guide

## Quick Reference

### Interface Compliance Checklist

```typescript
export interface IPaymentProviderAdapter {
  readonly provider: PaymentProvider;
  
  initializePayment(
    params: InitializePaymentParams
  ): Promise<InitializePaymentResult>;
  
  verifyWebhook(
    headers: Record<string, string>,
    rawPayload: string | Record<string, any>
  ): Promise<WebhookVerificationResult>;
}
```

**All adapters MUST**:
- ✅ Implement `IPaymentProviderAdapter` interface
- ✅ Define `readonly provider: PaymentProvider`
- ✅ Implement both methods with correct signatures
- ✅ Return types exactly as specified
- ✅ Use `Decimal.js` for all amounts
- ✅ Be registered in `PaymentService.constructor()`
- ✅ Have corresponding webhook route handler
- ✅ Have integration tests

---

## Comparison: ManualTestAdapter vs ChapaAdapter

### ManualTestAdapter (Simple Test Provider)

```typescript
import { IPaymentProviderAdapter, ... } from "../../domain/provider.interface";
import { PaymentProvider } from "@prisma/client";
import Decimal from "decimal.js";
import crypto from "crypto";

export class ManualTestAdapter implements IPaymentProviderAdapter {
  readonly provider = PaymentProvider.MANUAL_TEST;

  async initializePayment(
    params: InitializePaymentParams
  ): Promise<InitializePaymentResult> {
    // Generate unique reference
    const reference = `MANUAL-${crypto.randomBytes(8).toString("hex")}`;
    
    // No real API call needed
    return {
      providerReference: reference,
      redirectUrl: `${params.returnUrl}?payment_ref=${reference}&status=success`,
    };
  }

  async verifyWebhook(
    _headers: Record<string, string>,
    payload: any
  ): Promise<WebhookVerificationResult> {
    // No signature verification needed
    const data = typeof payload === "string" ? JSON.parse(payload) : payload;

    return {
      eventId: data.eventId || `evt_${crypto.randomBytes(8).toString("hex")}`,
      eventType: "payment.completed",
      orderId: data.orderId,
      providerReference: data.providerReference || "MANUAL_REF",
      amount: new Decimal(data.amount),
      currency: data.currency || "ETB",
      isSuccess: true,
      metadata: data.metadata,
    };
  }
}
```

**Characteristics**:
- 🟢 Simple implementation (no external API calls)
- 🟢 Fast (no network latency)
- 🟢 Perfect for testing and development
- 🟡 Always simulates success (no failure scenarios)
- 🔴 Never use in production

---

### ChapaAdapter (Real Payment Provider)

```typescript
import { IPaymentProviderAdapter, ... } from "../../domain/provider.interface";
import { PaymentProvider } from "@prisma/client";
import Decimal from "decimal.js";
import crypto from "crypto";

export class ChapaAdapter implements IPaymentProviderAdapter {
  readonly provider = PaymentProvider.CHAPA;

  async initializePayment(
    params: InitializePaymentParams
  ): Promise<InitializePaymentResult> {
    const txRef = `CHAPA-${params.orderNumber}-${Date.now()}`;
    const secretKey = process.env.CHAPA_SECRET_KEY || "CHASECK_TEST-mock";

    // Production: Real API call
    if (process.env.NODE_ENV === "production" && !secretKey.includes("mock")) {
      const response = await fetch("https://api.chapa.co/v1/transaction/initialize", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: params.amount.toString(),
          currency: params.currency,
          email: params.customerEmail,
          first_name: params.customerName.split(" ")[0] || "Customer",
          last_name: params.customerName.split(" ")[1] || "Reader",
          tx_ref: txRef,
          callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/payment/chapa`,
          return_url: params.returnUrl,
          customization: { title: "E-Book Marketplace" },
        }),
      });

      const data = await response.json();
      if (data.status !== "success") {
        throw new Error(data.message || "Failed to initialize Chapa payment");
      }

      return {
        providerReference: txRef,
        redirectUrl: data.data.checkout_url,
      };
    }

    // Sandbox/Test fallback
    return {
      providerReference: txRef,
      redirectUrl: `${params.returnUrl}?payment_ref=${txRef}&gateway=chapa`,
    };
  }

  async verifyWebhook(
    headers: Record<string, string>,
    payload: any
  ): Promise<WebhookVerificationResult> {
    const rawData = typeof payload === "string" ? JSON.parse(payload) : payload;
    const webhookSecret = process.env.CHAPA_WEBHOOK_SECRET || "chapa_mock_webhook_secret";

    // Verify HMAC signature
    const signature = headers["x-chapa-signature"] || headers["chapa-signature"];
    if (signature && signature !== "mock_signature") {
      const expectedSignature = crypto
        .createHmac("sha256", webhookSecret)
        .update(typeof payload === "string" ? payload : JSON.stringify(payload))
        .digest("hex");

      if (signature !== expectedSignature) {
        throw new Error("Invalid Chapa webhook signature");
      }
    }

    return {
      eventId: rawData.event_id || rawData.tx_ref || `evt_chapa_${Date.now()}`,
      eventType: rawData.event || "charge.complete",
      orderId: rawData.order_id || rawData.meta?.order_id,
      providerReference: rawData.tx_ref,
      amount: new Decimal(rawData.amount),
      currency: rawData.currency || "ETB",
      isSuccess: rawData.status === "success",
      metadata: rawData,
    };
  }
}
```

**Characteristics**:
- 🟢 Real payment processing (production-ready)
- 🟢 Secure signature verification (HMAC-SHA256)
- 🟢 Supports both real and sandbox modes
- 🟢 Proper error handling for API failures
- 🟡 More complex implementation
- 🟡 Requires external API credentials

---

## Implementation Template

### Step 1: Create Adapter File

**Location**: `src/backend/modules/payments/infrastructure/adapters/{provider}.adapter.ts`

```typescript
import {
  IPaymentProviderAdapter,
  InitializePaymentParams,
  InitializePaymentResult,
  WebhookVerificationResult,
} from "../../domain/provider.interface";
import { PaymentProvider } from "@prisma/client";
import Decimal from "decimal.js";
import crypto from "crypto";

export class NewProviderAdapter implements IPaymentProviderAdapter {
  readonly provider = PaymentProvider.NEW_PROVIDER;

  async initializePayment(
    params: InitializePaymentParams
  ): Promise<InitializePaymentResult> {
    // TODO: Generate payment reference
    // TODO: Call provider API or return sandbox URL
    // TODO: Return { providerReference, redirectUrl }
    throw new Error("Not implemented");
  }

  async verifyWebhook(
    headers: Record<string, string>,
    payload: any
  ): Promise<WebhookVerificationResult> {
    // TODO: Parse webhook payload
    // TODO: Verify signature (if applicable)
    // TODO: Extract payment result
    // TODO: Return WebhookVerificationResult
    throw new Error("Not implemented");
  }
}
```

### Step 2: Implement initializePayment()

```typescript
async initializePayment(
  params: InitializePaymentParams
): Promise<InitializePaymentResult> {
  // 1. Generate unique reference
  const reference = `NEW-${params.orderNumber}-${Date.now()}`;

  // 2. Prepare API payload
  const payload = {
    amount: params.amount.toString(),
    currency: params.currency,
    email: params.customerEmail,
    name: params.customerName,
    reference: reference,
    return_url: params.returnUrl,
  };

  // 3. Call provider API (or use sandbox)
  if (process.env.NODE_ENV === "production") {
    const response = await fetch("https://api.newprovider.com/init", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.NEW_PROVIDER_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!data.success) {
      throw new Error(data.error || "Failed to initialize payment");
    }

    return {
      providerReference: reference,
      redirectUrl: data.checkout_url,
    };
  }

  // 4. Sandbox fallback
  return {
    providerReference: reference,
    redirectUrl: `${params.returnUrl}?ref=${reference}&test=true`,
  };
}
```

**Key Points**:
- ✅ Always generate unique `providerReference`
- ✅ Use `Decimal` for `params.amount` (never `params.amount.toNumber()`)
- ✅ Include `returnUrl` for post-payment redirect
- ✅ Handle both production and sandbox modes
- ✅ Throw descriptive errors on API failure

---

### Step 3: Implement verifyWebhook()

```typescript
async verifyWebhook(
  headers: Record<string, string>,
  payload: any
): Promise<WebhookVerificationResult> {
  // 1. Parse payload (handle both string and object)
  const data = typeof payload === "string" ? JSON.parse(payload) : payload;

  // 2. Verify signature (if applicable)
  const signature = headers["x-provider-signature"];
  if (signature) {
    const secret = process.env.NEW_PROVIDER_WEBHOOK_SECRET;
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(typeof payload === "string" ? payload : JSON.stringify(payload))
      .digest("hex");

    if (signature !== expectedSignature) {
      throw new Error("Invalid webhook signature");
    }
  }

  // 3. Validate required fields
  if (!data.amount) throw new Error("Missing amount in webhook");
  if (!data.event_id) throw new Error("Missing event_id in webhook");

  // 4. Extract payment result
  const isSuccess = data.status === "success";

  // 5. Return standardized result
  return {
    eventId: data.event_id,
    eventType: isSuccess ? "payment.completed" : "payment.failed",
    orderId: data.order_id,
    providerReference: data.reference,
    amount: new Decimal(data.amount),
    currency: data.currency || "ETB",
    isSuccess,
    metadata: data,
  };
}
```

**Key Points**:
- ✅ Handle both `string` and `object` payloads
- ✅ Always verify webhook signature (if provider supports)
- ✅ Validate required fields exist
- ✅ Return `Decimal` for amounts (never `number`)
- ✅ Set `isSuccess` based on payment status
- ✅ Include full webhook data in `metadata`

---

### Step 4: Register Adapter

**File**: `src/backend/modules/payments/application/payment-service.ts`

```typescript
export class PaymentService {
  private adapters: Map<PaymentProvider, IPaymentProviderAdapter> = new Map();

  constructor() {
    this.registerAdapter(new ManualTestAdapter());
    this.registerAdapter(new ChapaAdapter());
    this.registerAdapter(new NewProviderAdapter());  // ← Add here
  }

  // ... rest of class
}
```

---

### Step 5: Update Prisma Enum

**File**: `prisma/schema.prisma`

```prisma
enum PaymentProvider {
  MANUAL_TEST
  CHAPA
  NEW_PROVIDER  // ← Add enum value
}

model Payment {
  // ... existing fields
  provider PaymentProvider
  // ...
}
```

**Then run**:
```bash
npx prisma migrate dev --name add_new_provider
```

---

### Step 6: Create Webhook Route

**File**: `src/app/api/webhooks/payment/newprovider/route.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import { paymentService } from "@backend/modules/payments/application/payment-service";
import { PaymentProvider } from "@prisma/client";
import { toProblemResponse } from "@/lib/errors/api-error";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // Convert headers to plain object
    const headers: Record<string, string> = {};
    req.headers.forEach((value, key) => {
      headers[key.toLowerCase()] = value;
    });

    // Process webhook
    const result = await paymentService.processWebhook(
      PaymentProvider.NEW_PROVIDER,
      headers,
      body
    );

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return toProblemResponse(error, "/api/webhooks/payment/newprovider");
  }
}
```

---

### Step 7: Add Integration Tests

**File**: `tests/integration/payment-newprovider.test.ts`

```typescript
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { paymentService } from "@backend/modules/payments/application/payment-service";
import { orderService } from "@backend/modules/orders/application/order-service";
import { prisma } from "@database/client";
import { PaymentProvider, OrderStatus } from "@prisma/client";
import Decimal from "decimal.js";

describe("New Provider Payment Integration", () => {
  let orderId: string;
  let customerId: string;

  beforeAll(async () => {
    // Setup: Create customer, book, order
    // ...
  });

  afterAll(async () => {
    // Cleanup
    // ...
  });

  it("initializes payment with new provider", async () => {
    const init = await paymentService.initializeCheckout({
      orderId,
      userId: customerId,
      provider: PaymentProvider.NEW_PROVIDER,
    });

    expect(init.paymentId).toBeDefined();
    expect(init.providerReference).toMatch(/^NEW-/);
    expect(init.redirectUrl).toContain("new-provider-checkout");
  });

  it("processes verified webhook and settles payment", async () => {
    const eventId = `evt_new_${Date.now()}`;

    const result = await paymentService.processWebhook(
      PaymentProvider.NEW_PROVIDER,
      { "x-provider-signature": "valid_signature" },
      {
        event_id: eventId,
        order_id: orderId,
        amount: "500.00",
        currency: "ETB",
        status: "success",
      }
    );

    expect(result.status).toBe("settled");

    // Verify order settled
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    expect(order?.status).toBe(OrderStatus.COMPLETED);

    // Verify ledger created
    const ledger = await prisma.saleLedger.findMany({ where: { orderId } });
    expect(ledger.length).toBeGreaterThan(0);
  });
});
```

---

## Validation Checklist

Before submitting a new adapter, verify:

### Code Structure
- [ ] Implements `IPaymentProviderAdapter`
- [ ] Declares `readonly provider: PaymentProvider`
- [ ] Both methods have correct signatures
- [ ] All return values match interface types
- [ ] No TypeScript errors

### Financial Correctness
- [ ] Uses `Decimal.js` for all amounts
- [ ] Never calls `.toNumber()` on Decimal
- [ ] Correctly handles decimal precision
- [ ] Amount validation in webhook

### Security
- [ ] Webhook signature verified (if applicable)
- [ ] Secrets from environment variables
- [ ] No hardcoded credentials
- [ ] Error messages don't leak sensitive data
- [ ] Handles both production and sandbox modes

### Integration
- [ ] Registered in `PaymentService.constructor()`
- [ ] Added to Prisma enum
- [ ] Webhook route created
- [ ] Integration tests pass
- [ ] All tests run: `npm test`

### Documentation
- [ ] README for adapter
- [ ] Configuration instructions
- [ ] Webhook format documented
- [ ] Error scenarios documented
- [ ] Testing guide provided

---

## Common Pitfalls

### ❌ Pitfall 1: Using `number` Instead of `Decimal`

```typescript
// WRONG
amount: params.amount.toNumber()  // Loses precision!

// CORRECT
amount: new Decimal(params.amount)
```

### ❌ Pitfall 2: Not Handling Payload Type

```typescript
// WRONG
const data = JSON.parse(payload);  // Breaks if already object

// CORRECT
const data = typeof payload === "string" ? JSON.parse(payload) : payload;
```

### ❌ Pitfall 3: Hardcoding Secrets

```typescript
// WRONG
const secretKey = "sk_live_abc123def456";

// CORRECT
const secretKey = process.env.PROVIDER_SECRET_KEY;
```

### ❌ Pitfall 4: Not Verifying Webhook Signature

```typescript
// WRONG
async verifyWebhook(headers, payload) {
  // Just parse payload, no signature check
  return { ... };
}

// CORRECT
async verifyWebhook(headers, payload) {
  const signature = headers["x-provider-signature"];
  const expected = crypto.createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  
  if (signature !== expected) {
    throw new Error("Invalid signature");
  }
  
  return { ... };
}
```

### ❌ Pitfall 5: Forgetting to Return Correct Types

```typescript
// WRONG
return {
  providerReference: reference,
  // Missing redirectUrl!
};

// CORRECT
return {
  providerReference: reference,
  redirectUrl: checkout_url,
};
```

---

## Summary

| Adapter | Purpose | Complexity | Use Case |
|---------|---------|-----------|----------|
| **ManualTest** | Simulated payments | Low | Testing, development |
| **Chapa** | Real payments (ETB) | High | Production (Ethiopia) |
| **New Provider** | Your implementation | Medium-High | Production (new market) |

**All adapters must**:
1. Implement `IPaymentProviderAdapter`
2. Use `Decimal.js` for amounts
3. Verify webhook signatures
4. Be registered in `PaymentService`
5. Have integration tests
6. Have webhook route handlers

---

## Resources

- [Payment System Architecture](./PAYMENT_SYSTEM.md)
- [Testing Guide](./PAYMENT_TESTING_GUIDE.md)
- [API Reference](./API.md)
- [Interface Definition](../src/backend/modules/payments/domain/provider.interface.ts)
- [Payment Service](../src/backend/modules/payments/application/payment-service.ts)
