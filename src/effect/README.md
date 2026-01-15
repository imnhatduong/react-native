# Effect-TS Setup

This directory contains the Effect-TS infrastructure for the Movea app.

## 📁 Directory Structure

```
src/effect/
├── adapters/         # Data source adapters (Supabase, AsyncStorage, etc.)
├── context/          # Service context definitions (Context.Tag)
├── errors/           # Tagged error types
├── providers/        # Layer implementations and runtime
└── utils/            # Effect utilities (schedules, helpers)
```

## 🎯 What's Been Set Up (Phase 1)

### 1. ✅ Dependencies Installed
- `effect` - Core Effect-TS library
- `@effect/platform` - Platform abstractions
- `vitest` + `@effect/vitest` - Testing support

### 2. ✅ Error Types Defined
Tagged errors for type-safe error handling:

- **[AuthError](./errors/auth.ts)** - Authentication failures
- **[WalletError](./errors/wallet.ts)** - Wallet operation failures
- **[BookingError](./errors/booking.ts)** - Booking operation failures

#### Example Usage:
```typescript
import { AuthError } from "@/effect/errors"

// Use in Effect.catchTag
Effect.catchTag("AuthError", (error) =>
  Effect.match(error._tag, {
    invalidCredentials: () => showLoginError(),
    networkError: () => showRetryOption(),
    timeout: () => showTimeoutMessage()
  })
)
```

### 3. ✅ Runtime Configured
- **[ManagedRuntime](./providers/runtime.ts)** - Pre-configured runtime for running Effect programs

#### Example Usage:
```typescript
import { runEffect } from "@/effect/providers/runtime"
import { Effect } from "effect"

// In React components
const handleSubmit = async () => {
  const program = Effect.tryPromise({
    try: () => api.call(),
    catch: (error) => new MyError(error)
  })

  const result = await runEffect(program)
  // Handle result
}
```

### 4. ✅ Utilities Created
- **[Schedules](./utils/schedule.ts)** - Pre-configured retry schedules
- **[Promise helpers](./utils/promise.ts)** - Promise-to-Effect converters

#### Example Usage:
```typescript
import { retrySchedule } from "@/effect/utils"
import { Effect } from "effect"

// Add retry with exponential backoff
Effect.retry(
  myEffect,
  retrySchedule // 100ms → 200ms → 400ms → 800ms (max 3 retries)
)
```

## 📚 Next Steps

### Phase 2: Migrate AuthService (Coming Next)
Convert the first service to Effect with:
- Tagged errors for auth scenarios
- Retry logic for OAuth flows
- Timeout on authentication (30s)

### Phase 3: Migrate WalletService
- Transactional operations with Effect.gen
- Concurrency control with Semaphore
- Caching layer (TTL: 30s)

### Phase 4: Migrate BookingService
- Multi-service coordination
- Stream-based pagination
- Comprehensive error handling

## 🔗 Documentation Resources

- [Effect Guide](https://effect.website/docs/guide/writing-effect-code)
- [Error Management](https://effect.website/docs/error-management)
- [Services & Layers](https://effect.website/docs/requirements-management/services)
- [Concurrency](https://effect.website/docs/concurrency)
- [Testing](https://effect.website/docs/testing)

## 🚀 Quick Reference

### Effect.gen (Like async/await)
```typescript
const program = Effect.gen(function* () {
  const user = yield* getUser(userId)
  const wallet = yield* getWallet(user.walletId)
  const balance = yield* topUp(wallet.id, 100)
  return balance
})
```

### Error Handling
```typescript
Effect.catchTag("WalletError", (error) =>
  Effect.match(error.message, {
    insufficientBalance: () => showError("Add funds"),
    transactionFailed: () => showError("Try again")
  })
)
```

### Retry & Timeout
```typescript
Effect.retry(
  effect,
  Schedule.exponential("100 millis", "2 seconds")
).pipe(
  Effect.timeout("5 seconds")
)
```

### Running Effects
```typescript
// Async
await Effect.runPromise(effect)

// Sync (no async operations)
Effect.runSync(effect)

// With pre-configured runtime
await runEffect(effect)
```

---

**Phase 1 Complete! 🎉** Ready to start migrating services to Effect.
