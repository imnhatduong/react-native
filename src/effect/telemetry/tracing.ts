/**
 * Effect Tracing Configuration
 *
 * This file sets up tracing for Effect programs to track execution flow,
 * performance, and errors in both development and production.
 *
 * @see https://effect.website/docs/observability/tracing
 */

import { Effect } from 'effect';
import { Platform } from 'react-native';

/**
 * Development mode flag
 */
const isDevelopment = __DEV__;

/**
 * Correlation ID context for tracking related operations
 */
export interface CorrelationContext {
  correlationId: string;
  parentSpanId?: string;
  spanId?: string;
  userId?: string;
  sessionId?: string;
  tags?: Record<string, string>;
}

/**
 * Generate a unique correlation ID for tracing related operations
 *
 * @example
 * ```ts
 * import { generateCorrelationId } from "@/effect/telemetry/tracing"
 *
 * const correlationId = generateCorrelationId('auth')
 * // Returns: "auth_1699876543_abc123"
 * ```
 */
export function generateCorrelationId(prefix: string = 'op'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Generate a unique span ID
 */
export function generateSpanId(): string {
  return `span_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Store for correlation context (simplified version)
 * In production, you'd use async local storage or context propagation
 */
const correlationContextStore = new Map<string, CorrelationContext>();

/**
 * Set correlation context for an operation
 */
export function setCorrelationContext(key: string, context: CorrelationContext): void {
  correlationContextStore.set(key, context);
}

/**
 * Get correlation context for an operation
 */
export function getCorrelationContext(key: string): CorrelationContext | undefined {
  return correlationContextStore.get(key);
}

/**
 * Enable tracing for an Effect program
 *
 * @example
 * ```ts
 * import { withTracing } from "@/effect/telemetry/tracing"
 *
 * const program = pipe(
 *   authService.signIn(data),
 *   withTracing
 * )
 * ```
 */
export const withTracing = <A, E, R>(
  effect: Effect.Effect<A, E, R>,
): Effect.Effect<A, E, R> => {
  return Effect.tapError(effect, (error) =>
    Effect.gen(function* () {
      // Log the error with tracing
      yield* Effect.sync(() => {
        console.error('[Trace Error]', error);

        // In development, show more details
        if (isDevelopment) {
          console.error('[Trace Error Details]', {
            error,
            stack: error instanceof Error ? error.stack : undefined,
            platform: Platform.OS,
          });
        }
      });

      // In production, you could send to a monitoring service
      if (!isDevelopment) {
        // Send error to monitoring service (Sentry, Datadog, etc.)
        console.error('[Production Error]', {
          error,
          platform: Platform.OS,
        });
      }
    }),
  );
};

/**
 * Trace execution time of an Effect program with enhanced attributes
 *
 * @example
 * ```ts
 * import { traceExecutionTime } from "@/effect/telemetry/tracing"
 *
 * const program = traceExecutionTime(
 *   'Database Query',
 *   walletServiceEffect.getWallet(userId),
 *   { userId: '123', operation: 'fetch_wallet' }
 * )
 * ```
 */
export const traceExecutionTime = <A, E, R>(
  name: string,
  effect: Effect.Effect<A, E, R>,
  attributes?: Record<string, unknown>,
): Effect.Effect<A, E, R> => {
  return Effect.gen(function* () {
    const startTime = Date.now();
    const spanId = generateSpanId();
    const timestamp = new Date().toISOString();

    // Log start in development with enhanced context
    if (isDevelopment) {
      yield* Effect.sync(() => {
        console.log(`[Trace Starting] ${name}`, {
          spanId,
          timestamp,
          attributes: attributes || {},
          platform: Platform.OS,
        });
      });
    }

    // Run the effect with a span
    const result = yield* effect.pipe(
      Effect.withSpan(name, { attributes: { ...attributes, spanId, startTime, platform: Platform.OS } }),
    );

    // Calculate duration
    const duration = Date.now() - startTime;

    // Log completion in development with metrics
    if (isDevelopment) {
      yield* Effect.sync(() => {
        const logData = {
          spanId,
          duration: `${duration}ms`,
          timestamp: new Date().toISOString(),
          attributes: attributes || {},
        };

        if (duration > 3000) {
          console.warn(`[Trace Slow Operation] ${name}`, logData);
        } else {
          console.log(`[Trace Completed] ${name} in ${duration}ms`, logData);
        }
      });
    }

    return result;
  });
};

/**
 * Trace multiple operations
 *
 * @example
 * ```ts
 * import { traceMultiple } from "@/effect/telemetry/tracing"
 *
 * const program = traceMultiple([
 *   ['Fetch User', fetchUser(userId)],
 *   ['Fetch Wallet', fetchWallet(userId)],
 *   ['Fetch Tickets', fetchTickets(userId)]
 * ])
 * ```
 */
export const traceMultiple = <A, E, R>(
  operations: [string, Effect.Effect<A, E, R>][],
): Effect.Effect<A[], E, R> => {
  return Effect.gen(function* () {
    const results: A[] = [];

    for (const [name, effect] of operations) {
      const result = yield* traceExecutionTime(name, effect);
      results.push(result);
    }

    return results;
  });
};

/**
 * Create a span for manual tracing
 *
 * @example
 * ```ts
 * import { createSpan } from "@/effect/telemetry/tracing"
 *
 * const program = Effect.gen(function* () {
 *   yield* createSpan('Database Operation', async () => {
 *     // Perform operation
 *   })
 * })
 * ```
 */
export const createSpan = <A>(
  name: string,
  fn: () => Promise<A>,
): Effect.Effect<A, unknown, never> => {
  return Effect.gen(function* () {
    const startTime = Date.now();

    if (isDevelopment) {
      yield* Effect.sync(() => {
        console.log(`[Span Start] ${name}`);
      });
    }

    try {
      const result = yield* Effect.tryPromise({
        try: fn,
        catch: (error) => {
          console.error(`[Span Error] ${name}:`, error);
          return error;
        },
      });

      const duration = Date.now() - startTime;

      if (isDevelopment) {
        yield* Effect.sync(() => {
          console.log(`[Span End] ${name} (${duration}ms)`);
        });
      }

      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      console.error(`[Span Failed] ${name} (${duration}ms):`, error);
      throw error;
    }
  });
};

/**
 * Enable global tracing for all Effect programs
 */
export const enableGlobalTracing = () => {
  if (isDevelopment) {
    // Enable detailed logging in development
    (globalThis as any).__EFFECT_TRACING_ENABLED__ = true;
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║            Effect Tracing - Enhanced Edition              ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    console.log('[Effect Tracing] ✅ Enabled with enhanced features:');
    console.log('[Effect Tracing] 📊 Correlation IDs for distributed tracing');
    console.log('[Effect Tracing] 🔗 Span linking for parent-child relationships');
    console.log('[Effect Tracing] 📝 Custom attributes for operation context');
    console.log('[Effect Tracing] ⏱️ Performance metrics and slow operation detection');
    console.log('╔════════════════════════════════════════════════════════════╗');
  }
};

/**
 * Trace with correlation ID for tracking related operations across services
 *
 * @example
 * ```ts
 * import { traceWithCorrelation } from "@/effect/telemetry/tracing"
 *
 * const program = traceWithCorrelation(
 *   'User Registration Flow',
 *   authService.signUp(data),
 *   { userId: '123', flow: 'registration' }
 * )
 * ```
 */
export const traceWithCorrelation = <A, E, R>(
  name: string,
  effect: Effect.Effect<A, E, R>,
  context: Partial<CorrelationContext> = {},
): Effect.Effect<A, E, R> => {
  return Effect.gen(function* () {
    const correlationId = context.correlationId || generateCorrelationId(name.toLowerCase().replace(/\s+/g, '_'));
    const parentSpanId = context.parentSpanId;
    const spanId = generateSpanId();

    const fullContext: CorrelationContext = {
      correlationId,
      parentSpanId,
      spanId,
      ...context,
    };

    // Store correlation context
    setCorrelationContext(correlationId, fullContext);

    // Log with correlation context
    if (isDevelopment) {
      yield* Effect.sync(() => {
        console.log(`[Trace Starting] ${name}`, {
          correlationId,
          spanId,
          parentSpanId,
          userId: context.userId,
          tags: context.tags,
        });
      });
    }

    const startTime = Date.now();
    const result = yield* effect.pipe(
      Effect.withSpan(name, {
        attributes: {
          correlationId,
          spanId,
          parentSpanId,
          userId: context.userId,
          ...context.tags,
        },
      }),
    );
    const duration = Date.now() - startTime;

    if (isDevelopment) {
      yield* Effect.sync(() => {
        console.log(`[Trace Completed] ${name} in ${duration}ms`, {
          correlationId,
          spanId,
          duration: `${duration}ms`,
        });
      });
    }

    return result;
  });
};

/**
 * Trace with request/response context for API operations
 *
 * @example
 * ```ts
 * import { traceApiCall } from "@/effect/telemetry/tracing"
 *
 * const program = traceApiCall(
 *   'POST /api/auth/signin',
 *   authService.signIn(data),
 *   { endpoint: '/api/auth/signin', method: 'POST' }
 * )
 * ```
 */
export const traceApiCall = <A, E, R>(
  endpoint: string,
  effect: Effect.Effect<A, E, R>,
  metadata: {
    method?: string;
    userId?: string;
    requestBodySize?: number;
    expectedResponseSize?: number;
  } = {},
): Effect.Effect<A, E, R> => {
  return traceWithCorrelation(
    `API: ${metadata.method || 'GET'} ${endpoint}`,
    effect,
    {
      tags: {
        endpoint,
        method: metadata.method || 'GET',
        ...metadata.userId && { userId: metadata.userId },
      },
    },
  );
};

/**
 * Trace with performance thresholds for SLA monitoring
 *
 * @example
 * ```ts
 * import { traceWithPerformanceThresholds } from "@/effect/telemetry/tracing"
 *
 * const program = traceWithPerformanceThresholds(
 *   'Payment Processing',
 *   paymentService.process(amount),
 *   { warning: 1000, critical: 3000 }
 * )
 * ```
 */
export const traceWithPerformanceThresholds = <A, E, R>(
  name: string,
  effect: Effect.Effect<A, E, R>,
  thresholds: {
    warning?: number; // Warn if slower than this (ms)
    critical?: number; // Critical alert if slower than this (ms)
  } = {},
): Effect.Effect<A, E, R> => {
  return Effect.gen(function* () {
    const startTime = Date.now();
    const spanId = generateSpanId();

    if (isDevelopment) {
      yield* Effect.sync(() => {
        console.log(`[Performance Trace] ${name}`, {
          spanId,
          thresholds,
        });
      });
    }

    const result = yield* effect.pipe(
      Effect.withSpan(name, { attributes: { spanId, ...thresholds } }),
    );

    const duration = Date.now() - startTime;

    if (isDevelopment) {
      if (thresholds.critical && duration > thresholds.critical) {
        yield* Effect.sync(() => {
          console.error(`[Performance CRITICAL] ${name} took ${duration}ms (threshold: ${thresholds.critical}ms)`, {
            spanId,
            duration,
            severity: 'critical',
          });
        });
      } else if (thresholds.warning && duration > thresholds.warning) {
        yield* Effect.sync(() => {
          console.warn(`[Performance Warning] ${name} took ${duration}ms (threshold: ${thresholds.warning}ms)`, {
            spanId,
            duration,
            severity: 'warning',
          });
        });
      } else {
        yield* Effect.sync(() => {
          console.log(`[Performance OK] ${name} took ${duration}ms`, {
            spanId,
            duration,
            severity: 'ok',
          });
        });
      }
    }

    return result;
  });
};
