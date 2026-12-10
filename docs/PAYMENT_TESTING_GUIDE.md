# Payment System Testing Guide

## Quick Start

### Run Payment Tests

```bash
# Run only payment tests
npm test payment-and-entitlement.test.ts

# Run all integration tests
npm test -- --run

# Run with watch mode
npm test -- payment-and-entitlement.test.ts
```

---

## Test Scenarios

### Scenario 1: Complete Payment Flow (Happy Path)

```typescript
// Test: payment-and-entitlement.test.ts
// "processes verified payment webhook and grants active digital entitlement"

Steps:
1. Register customer and seller
2. Seller publishes book (passes moderation)
3. Customer adds book to cart
4. Customer creates order
5. Initialize payment with MANUAL_TEST provider
6. Process webhook with matching orderId and amount
7. Verify:
   - Order status changed to COMPLETED
   - Ledger entries created (commission + net earnings)
   - Customer entitlement created and ACTIVE
   - Seller balance credited
```

**Expected Results**:
- ✅ Order moves from PENDING → COMPLETED
- ✅ 2 ledger entries created (commission at -15%, earnings at +85%)
- ✅ Seller pendingBalance increased by 85% amount
- ✅ Customer receives active entitlement
- ✅ Idempotency: Replaying webhook returns "duplicate"

---

### Scenario 2: Webhook Idempotency

```
Step 1: Send Webhook #1
  eventId: "evt_test_123"
  orderId: "ord_abc"
  amount: 500
  
  Result: 
    - Order settled
    - 2 ledger entries created
    - Entitlement granted
    - Status: "settled"

Step 2: Resend Same Webhook (replay)
  eventId: "evt_test_123"  ← Same event ID
  orderId: "ord_abc"
  amount: 500
  
  Result:
    - Order NOT modified (already COMPLETED)
    - Ledger entries: still 2 (not duplicated)
    - Entitlement: still active (not duplicated)
    - Status: "duplicate" (detected and skipped)
```

**Verification Code**:
```typescript
it("prevents duplicate ledger entries on idempotent webhook replay", async () => {
  const eventId = `evt_test_${Date.now()}`;

  // First webhook
  const result1 = await paymentService.processWebhook(
    PaymentProvider.MANUAL_TEST,
    {},
    { eventId, orderId, amount: 500, currency: "ETB" }
  );
  expect(result1.status).toBe("settled");

  const ledger1 = await prisma.saleLedger.findMany({ where: { orderId } });
  expect(ledger1.length).toBe(2);

  // Replay same webhook
  const result2 = await paymentService.processWebhook(
    PaymentProvider.MANUAL_TEST,
    {},
    { eventId, orderId, amount: 500, currency: "ETB" }
  );
  expect(result2.status).toBe("duplicate");

  // Verify no duplicates
  const ledger2 = await prisma.saleLedger.findMany({ where: { orderId } });
  expect(ledger2.length).toBe(2); // ← Still 2, not 4
});
```

---

## Manual Testing with cURL

### 1. Create Order for Testing

```bash
# Step 1: Register customer
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testcust_'$(date +%s)'@test.com",
    "password": "Password123!",
    "fullName": "Test Customer"
  }'

# Save customerId from response

# Step 2: Create book (via UI or API)
# Step 3: Add to cart
# Step 4: Create order
# Save orderId from response
```

### 2. Initialize Payment

```bash
curl -X POST http://localhost:3000/api/payments/initialize \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "YOUR_ORDER_ID",
    "provider": "MANUAL_TEST"
  }'

# Response:
# {
#   "paymentId": "pay_xxx",
#   "providerReference": "MANUAL-abc123def456",
#   "redirectUrl": "http://localhost:3000/checkout/YOUR_ORDER_ID/complete?payment_ref=MANUAL-abc123def456&status=success"
# }
```

### 3. Simulate Webhook (Settlement)

```bash
curl -X POST http://localhost:3000/api/webhooks/payment/manual \
  -H "Content-Type: application/json" \
  -d '{
    "eventId": "evt_test_'$(date +%s)'",
    "orderId": "YOUR_ORDER_ID",
    "amount": 500,
    "currency": "ETB",
    "providerReference": "MANUAL-abc123def456"
  }'

# Response:
# {
#   "status": "settled",
#   "orderId": "YOUR_ORDER_ID",
#   "orderNumber": "ORD-00001"
# }
```

### 4. Verify Results

```bash
# Check order status
curl http://localhost:3000/api/orders/YOUR_ORDER_ID \
  -H "Authorization: Bearer YOUR_TOKEN"

# Check seller balance
curl http://localhost:3000/api/sellers/dashboard \
  -H "Authorization: Bearer SELLER_TOKEN"

# Check customer entitlement
curl http://localhost:3000/api/library \
  -H "Authorization: Bearer CUSTOMER_TOKEN"
```

---

## Testing Error Scenarios

### Scenario: Amount Mismatch

```bash
# Try to settle with wrong amount
curl -X POST http://localhost:3000/api/webhooks/payment/manual \
  -H "Content-Type: application/json" \
  -d '{
    "eventId": "evt_test_999",
    "orderId": "YOUR_ORDER_ID",
    "amount": 999,  # ← Different amount
    "currency": "ETB"
  }'

# Expected: 400 Bad Request
# "Amount mismatch: expected 500.00, received 999.00"
```

### Scenario: Order Not Found

```bash
curl -X POST http://localhost:3000/api/webhooks/payment/manual \
  -H "Content-Type: application/json" \
  -d '{
    "eventId": "evt_test_000",
    "orderId": "INVALID_ORDER_ID",
    "amount": 500,
    "currency": "ETB"
  }'

# Expected: 404 Not Found
# "Order matching reference ... not found"
```

### Scenario: Duplicate Webhook

```bash
# Send same webhook twice
PAYLOAD='{
  "eventId": "evt_duplicate_123",
  "orderId": "YOUR_ORDER_ID",
  "amount": 500,
  "currency": "ETB"
}'

# First call
curl -X POST http://localhost:3000/api/webhooks/payment/manual \
  -H "Content-Type: application/json" \
  -d "$PAYLOAD"

# Second call (identical)
curl -X POST http://localhost:3000/api/webhooks/payment/manual \
  -H "Content-Type: application/json" \
  -d "$PAYLOAD"

# Second response should be:
# {
#   "status": "duplicate",
#   "eventId": "evt_duplicate_123"
# }
```

---

## Debugging Tips

### Enable Payment Logging

Add temporary logging to `manual.adapter.ts`:

```typescript
async initializePayment(params: InitializePaymentParams): Promise<InitializePaymentResult> {
  const reference = `MANUAL-${crypto.randomBytes(8).toString("hex")}`;
  
  console.log('[Payment] Initialize:', {
    orderId: params.orderId,
    amount: params.amount.toString(),
    currency: params.currency,
    reference,
  });

  return {
    providerReference: reference,
    redirectUrl: `${params.returnUrl}?payment_ref=${reference}&status=success`,
  };
}
```

### Check Database Records

```bash
# View orders
sqlite3 dev.db "SELECT id, orderNumber, status, totalAmount FROM orders LIMIT 10;"

# View payments
sqlite3 dev.db "SELECT id, orderId, provider, status FROM payments LIMIT 10;"

# View ledger entries
sqlite3 dev.db "SELECT orderId, entryType, amount FROM saleLedger LIMIT 10;"

# View entitlements
sqlite3 dev.db "SELECT userId, bookId, isActive FROM entitlements LIMIT 10;"

# View webhook events
sqlite3 dev.db "SELECT eventId, provider, processed FROM paymentWebhookEvent LIMIT 10;"
```

### Watch Test Output

```bash
npm test payment-and-entitlement.test.ts -- --reporter=verbose

# Or use Vitest UI
npm test -- --ui
```

---

## Load Testing (Future)

### Simulate Multiple Concurrent Webhooks

```typescript
it("handles concurrent webhook processing", async () => {
  const eventIds = Array.from({ length: 10 }, (_, i) => 
    `evt_concurrent_${i}`
  );

  const promises = eventIds.map(eventId =>
    paymentService.processWebhook(MANUAL_TEST, {}, {
      eventId,
      orderId,
      amount: 500,
      currency: "ETB",
    })
  );

  const results = await Promise.all(promises);

  // All should settle
  expect(results.every(r => r.status === "settled")).toBe(true);

  // But ledger should still have only 10 entries (not 100)
  const ledger = await prisma.saleLedger.findMany({ where: { orderId } });
  expect(ledger.length).toBe(10);
});
```

---

## Chapa Integration Testing

### Prerequisites

```env
CHAPA_SECRET_KEY=your-chapa-test-key
CHAPA_WEBHOOK_SECRET=your-webhook-secret
NODE_ENV=production  # To trigger real API calls
```

### Test Flow (Requires Chapa Account)

```bash
# 1. Initialize with Chapa provider
curl -X POST http://localhost:3000/api/payments/initialize \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "YOUR_ORDER_ID",
    "provider": "CHAPA"
  }'

# Response: { redirectUrl: "https://checkout.chapa.co/..." }

# 2. Customer goes to redirectUrl and pays in Chapa
# 3. Chapa sends webhook to /api/webhooks/payment/chapa
# 4. Payment automatically settles
```

### Webhook Test Payload (from Chapa docs)

```json
{
  "event": "charge.success",
  "tx_ref": "CHAPA-ORD-123-1234567890",
  "event_id": "evt_chapa_123",
  "amount": "500.00",
  "currency": "ETB",
  "status": "success",
  "meta": {
    "order_id": "YOUR_ORDER_ID"
  }
}
```

---

## Checklist for Manual Testing

- [ ] Can initialize payment with MANUAL_TEST provider
- [ ] redirectUrl is properly formatted
- [ ] Can call webhook endpoint with valid payload
- [ ] Webhook returns "settled" status on first call
- [ ] Webhook returns "duplicate" on replay with same eventId
- [ ] Order status changes from PENDING to COMPLETED
- [ ] Exactly 2 ledger entries created (commission + earnings)
- [ ] Seller balance increased by 85% amount
- [ ] Customer entitlement marked as ACTIVE
- [ ] Error handling works for invalid amounts
- [ ] Error handling works for missing orders
- [ ] Database transactions are atomic (all-or-nothing)

---

## Continuous Integration

### GitHub Actions Test Run

```yaml
# .github/workflows/docker-image.yml
- name: Run tests
  run: npm test
```

**Expected output**:
```
✓ tests/integration/payment-and-entitlement.test.ts (2)
  ✓ initializes checkout and generates payment record
  ✓ processes verified payment webhook and grants active digital entitlement

PASS  tests/integration/payment-and-entitlement.test.ts (450ms)
```

---

## Troubleshooting

### Test Fails: "Order not found"

**Cause**: Order wasn't created before webhook

**Solution**:
1. Check `beforeAll` hook runs successfully
2. Verify test creates order before initializing payment
3. Check database connection in tests

### Test Fails: "Amount mismatch"

**Cause**: Webhook amount doesn't exactly match order total

**Solution**:
1. Use same amount in both order creation and webhook
2. Check decimal precision (500.0 vs 500.00)
3. Verify no price modifications between order and payment

### Test Fails: "eventId already processed"

**Cause**: EventId key collision (unlikely but possible)

**Solution**:
1. Use unique eventIds: `evt_${Date.now()}_${Math.random()}`
2. Add suffix to prevent collisions

### Database Errors

**Cause**: Transaction isolation issues

**Solution**:
1. Ensure test isolation (each test has unique IDs)
2. Clean up in `afterAll` hook
3. Use transactions for test data

---

## References

- [Payment System Architecture](./PAYMENT_SYSTEM.md)
- [Integration Tests](../tests/integration/payment-and-entitlement.test.ts)
- [Payment Service](../src/backend/modules/payments/application/payment-service.ts)
- [Manual Adapter](../src/backend/modules/payments/infrastructure/adapters/manual.adapter.ts)
