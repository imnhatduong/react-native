/**
 * Effect Metrics Configuration
 *
 * This file sets up metrics collection for Effect programs to monitor
 * operation counts, success rates, failure rates, and performance.
 *
 * @see https://effect.website/docs/observability/metrics
 */

import { Effect } from 'effect';

/**
 * Development mode flag
 */
const isDevelopment = __DEV__;

/**
 * Histogram bucket for tracking value distributions
 */
interface HistogramBucket {
  count: number;
  sum: number;
  values: number[];
}

/**
 * Enhanced metric registry with histograms and percentiles
 * In production, you'd use a real metrics backend (Prometheus, Datadog, etc.)
 */
class MetricRegistry {
  private counters = new Map<string, number>();
  private gauges = new Map<string, number>();
  private histograms = new Map<string, HistogramBucket>();

  increment(name: string, amount: number = 1): void {
    const current = this.counters.get(name) || 0;
    this.counters.set(name, current + amount);

    if (isDevelopment) {
      console.log(`[Metric] ${name}: ${current + amount} (+${amount})`);
    }
  }

  set(name: string, value: number): void {
    this.gauges.set(name, value);

    if (isDevelopment) {
      console.log(`[Metric] ${name}: ${value}`);
    }
  }

  recordHistogram(name: string, value: number): void {
    const existing = this.histograms.get(name) || { count: 0, sum: 0, values: [] };
    existing.count++;
    existing.sum += value;
    existing.values.push(value);

    // Keep only last 1000 values to avoid memory issues
    if (existing.values.length > 1000) {
      existing.values.shift();
    }

    this.histograms.set(name, existing);

    if (isDevelopment) {
      console.log(`[Histogram] ${name}: ${value}ms (count: ${existing.count}, avg: ${(existing.sum / existing.count).toFixed(2)}ms)`);
    }
  }

  getHistogram(name: string): HistogramBucket | undefined {
    return this.histograms.get(name);
  }

  getPercentile(name: string, percentile: number): number | undefined {
    const histogram = this.histograms.get(name);
    if (!histogram || histogram.values.length === 0) {
      return undefined;
    }

    const sorted = [...histogram.values].sort((a, b) => a - b);
    const index = Math.ceil((percentile / 100) * sorted.length) - 1;
    return sorted[index];
  }

  getHistogramStats(name: string): {
    count: number;
    sum: number;
    avg: number;
    min: number;
    max: number;
    p50: number | undefined;
    p95: number | undefined;
    p99: number | undefined;
  } | undefined {
    const histogram = this.histograms.get(name);
    if (!histogram || histogram.values.length === 0) {
      return undefined;
    }

    const sorted = [...histogram.values].sort((a, b) => a - b);

    return {
      count: histogram.count,
      sum: histogram.sum,
      avg: histogram.sum / histogram.count,
      min: sorted[0],
      max: sorted[sorted.length - 1],
      p50: this.getPercentile(name, 50),
      p95: this.getPercentile(name, 95),
      p99: this.getPercentile(name, 99),
    };
  }

  getSuccessRate(successMetric: string, failureMetric: string): number | undefined {
    const success = this.counters.get(successMetric) || 0;
    const failure = this.counters.get(failureMetric) || 0;
    const total = success + failure;

    if (total === 0) {
      return undefined;
    }

    return (success / total) * 100;
  }

  getCounters(): Record<string, number> {
    return Object.fromEntries(this.counters);
  }

  getGauges(): Record<string, number> {
    return Object.fromEntries(this.gauges);
  }

  getHistograms(): Record<string, HistogramBucket> {
    return Object.fromEntries(this.histograms);
  }

  reset(): void {
    this.counters.clear();
    this.gauges.clear();
    this.histograms.clear();

    if (isDevelopment) {
      console.log('[Metrics] All metrics reset');
    }
  }
}

const registry = new MetricRegistry();

/**
 * Custom metric keys for our application
 */
export const AppMetrics = {
  // Auth metrics
  authSignInCount: 'auth_sign_in_count',
  authSignUpCount: 'auth_sign_up_count',
  authSignInFailed: 'auth_sign_in_failed',
  authSignUpFailed: 'auth_sign_up_failed',
  authSignOutCount: 'auth_sign_out_count',
  authChangePasswordCount: 'auth_change_password_count',
  authChangePasswordFailed: 'auth_change_password_failed',

  // Wallet metrics
  walletFetchCount: 'wallet_fetch_count',
  walletFetchFailed: 'wallet_fetch_failed',
  walletTopUpCount: 'wallet_top_up_count',
  walletTopUpFailed: 'wallet_top_up_failed',
  walletCreateCount: 'wallet_create_count',
  walletCreateFailed: 'wallet_create_failed',
  walletTransactionFetchCount: 'wallet_transaction_fetch_count',
  walletTransactionFetchFailed: 'wallet_transaction_fetch_failed',

  // Booking metrics
  bookingCreateCount: 'booking_create_count',
  bookingCreateFailed: 'booking_create_failed',
  bookingCancelCount: 'booking_cancel_count',
  bookingCancelFailed: 'booking_cancel_failed',
  bookingFetchCount: 'booking_fetch_count',
  bookingFetchFailed: 'booking_fetch_failed',
  bookingReserveSeatsCount: 'booking_reserve_seats_count',
  bookingReserveSeatsFailed: 'booking_reserve_seats_failed',
  bookingReleaseSeatsCount: 'booking_release_seats_count',
  bookingReleaseSeatsFailed: 'booking_release_seats_failed',

  // Ticket metrics
  ticketFetchCount: 'ticket_fetch_count',
  ticketFetchFailed: 'ticket_fetch_failed',
  ticketExpireCount: 'ticket_expire_count',
  ticketValidateCount: 'ticket_validate_count',
  ticketValidateFailed: 'ticket_validate_failed',
  ticketCheckStatusCount: 'ticket_check_status_count',
  ticketCheckStatusFailed: 'ticket_check_status_failed',

  // Movie metrics
  movieFetchCount: 'movie_fetch_count',
  movieFetchFailed: 'movie_fetch_failed',
  movieSearchCount: 'movie_search_count',
  movieSearchFailed: 'movie_search_failed',
  movieGetByIdCount: 'movie_get_by_id_count',
  movieGetByIdFailed: 'movie_get_by_id_failed',
  showtimeFetchCount: 'showtime_fetch_count',
  showtimeFetchFailed: 'showtime_fetch_failed',

  // Cinema metrics
  cinemaFetchCount: 'cinema_fetch_count',
  cinemaFetchFailed: 'cinema_fetch_failed',
  cinemaGetByIdCount: 'cinema_get_by_id_count',
  cinemaGetByIdFailed: 'cinema_get_by_id_failed',

  // Notification metrics
  notificationSendCount: 'notification_send_count',
  notificationSendFailed: 'notification_send_failed',
  notificationScheduleCount: 'notification_schedule_count',
  pushRegisterCount: 'push_register_count',
  pushRegisterFailed: 'push_register_failed',
  pushTokenSaveCount: 'push_token_save_count',
  pushTokenSaveFailed: 'push_token_save_failed',
  pushTokenDeactivateCount: 'push_token_deactivate_count',
  pushTokenDeactivateFailed: 'push_token_deactivate_failed',
  pushTokenDeleteCount: 'push_token_delete_count',
  pushTokenDeleteFailed: 'push_token_delete_failed',

  // Camera metrics
  cameraPickCount: 'camera_pick_count',
  cameraPickFailed: 'camera_pick_failed',
  imageCompressCount: 'image_compress_count',
  imageCompressFailed: 'image_compress_failed',
  cameraPermissionCount: 'camera_permission_count',
  cameraPermissionFailed: 'camera_permission_failed',
  galleryPermissionCount: 'gallery_permission_count',
  galleryPermissionFailed: 'gallery_permission_failed',

  // Profile/Settings metrics
  profileFetchCount: 'profile_fetch_count',
  profileFetchFailed: 'profile_fetch_failed',
  profileUpdateCount: 'profile_update_count',
  profileUpdateFailed: 'profile_update_failed',
  avatarUploadCount: 'avatar_upload_count',
  avatarUploadFailed: 'avatar_upload_failed',
  avatarDeleteCount: 'avatar_delete_count',
  avatarDeleteFailed: 'avatar_delete_failed',

  // Performance metrics
  operationDuration: 'operation_duration_milliseconds',
  slowOperationCount: 'slow_operation_count',

  // Error metrics
  errorCount: 'error_count',
  retryCount: 'retry_count',
  timeoutCount: 'timeout_count',
} as const;

/**
 * Increment a counter metric
 *
 * @example
 * ```ts
 * import { incrementMetric } from "@/effect/telemetry/metrics"
 *
 * const program = pipe(
 *   authService.signIn(data),
 *   Effect.tap(() => incrementMetric(AppMetrics.authSignInCount))
 * )
 * ```
 */
export const incrementMetric = (
  key: string,
  amount: number = 1,
): Effect.Effect<void> => {
  return Effect.sync(() => {
    registry.increment(key, amount);
  });
};

/**
 * Record a gauge metric (for durations, sizes, etc.)
 *
 * @example
 * ```ts
 * import { recordGauge } from "@/effect/telemetry/metrics"
 *
 * const program = pipe(
 *   operation,
 *   Effect.tap((duration) => recordGauge(AppMetrics.operationDuration, duration))
 * )
 * ```
 */
export const recordGauge = (
  key: string,
  value: number,
): Effect.Effect<void> => {
  return Effect.sync(() => {
    registry.set(key, value);
  });
};

/**
 * Wrap an Effect with automatic metrics tracking
 *
 * @example
 * ```ts
 * import { withMetrics } from "@/effect/telemetry/metrics"
 *
 * const program = withMetrics(
 *   'auth_sign_in',
 *   AppMetrics.authSignInCount,
 *   AppMetrics.authSignInFailed,
 *   authService.signIn(data)
 * )
 * ```
 */
export const withMetrics = <A, E, R>(
  name: string,
  successMetric: string,
  failureMetric: string,
  effect: Effect.Effect<A, E, R>,
): Effect.Effect<A, E, R> => {
  return Effect.gen(function* () {
    const startTime = Date.now();

    // Track success or failure
    const result = yield* Effect.either(effect);

    const duration = Date.now() - startTime;

    // Record duration
    yield* recordGauge(AppMetrics.operationDuration, duration);

    if (result._tag === 'Right') {
      // Success
      yield* incrementMetric(successMetric);

      // Log in development
      if (isDevelopment) {
        console.log(`[Metrics] ${name} succeeded in ${duration}ms`);
      }
    } else {
      // Failure
      yield* incrementMetric(failureMetric);

      // Log in development
      if (isDevelopment) {
        console.error(`[Metrics] ${name} failed in ${duration}ms:`, result.left);
      }
    }

    // Track slow operations (> 3 seconds)
    if (duration > 3000) {
      yield* incrementMetric(AppMetrics.slowOperationCount);

      if (isDevelopment) {
        console.warn(`[Metrics] ${name} is slow (${duration}ms)`);
      }
    }

    // Re-throw error if failed
    if (result._tag === 'Left') {
      throw result.left;
    }

    return result.right;
  });
};

/**
 * Track retries
 *
 * @example
 * ```ts
 * import { trackRetry } from "@/effect/telemetry/metrics"
 *
 * const program = pipe(
 *   operation,
 *   Effect.retry(retrySchedule),
 *   Effect.tap(() => trackRetry())
 * )
 * ```
 */
export const trackRetry = (): Effect.Effect<void> => {
  return incrementMetric(AppMetrics.retryCount);
};

/**
 * Track timeouts
 *
 * @example
 * ```ts
 * import { trackTimeout } from "@/effect/telemetry/metrics"
 *
 * const program = pipe(
 *   operation,
 *   Effect.timeout('10 seconds'),
 *   Effect.catchAll(() => Effect.tap(trackTimeout()))
 * )
 * ```
 */
export const trackTimeout = (): Effect.Effect<void> => {
  return incrementMetric(AppMetrics.timeoutCount);
};

/**
 * Get all metrics snapshot
 *
 * Useful for debugging and monitoring
 *
 * @example
 * ```ts
 * import { getMetricsSnapshot } from "@/effect/telemetry/metrics"
 *
 * const snapshot = await Effect.runPromise(getMetricsSnapshot())
 * console.log('Current metrics:', snapshot)
 * ```
 */
export const getMetricsSnapshot = (): Effect.Effect<{
  counters: Record<string, number>;
  gauges: Record<string, number>;
}> => {
  return Effect.sync(() => ({
    counters: registry.getCounters(),
    gauges: registry.getGauges(),
  }));
};

/**
 * Log metrics summary (development only)
 *
 * @example
 * ```ts
 * import { logMetricsSummary } from "@/effect/telemetry/metrics"
 *
 * // Call this periodically in development
 * setInterval(() => {
 *   Effect.runPromise(logMetricsSummary())
 * }, 30000) // Every 30 seconds
 * ```
 */
export const logMetricsSummary = (): Effect.Effect<void> => {
  return Effect.gen(function* () {
    if (isDevelopment) {
      const snapshot = yield* getMetricsSnapshot();
      console.log('[Metrics Summary]', {
        ...snapshot,
        timestamp: new Date().toISOString(),
      });
    }
  });
};

/**
 * Reset all metrics (useful for testing)
 *
 * @example
 * ```ts
 * import { resetMetrics } from "@/effect/telemetry/metrics"
 *
 * beforeEach(() => {
 *   Effect.runSync(resetMetrics())
 * })
 * ```
 */
export const resetMetrics = (): Effect.Effect<void> => {
  return Effect.sync(() => {
    registry.reset();

    if (isDevelopment) {
      console.log('[Metrics] Reset all metrics');
    }
  });
};

/**
 * Metrics aggregation helper
 *
 * @example
 * ```ts
 * import { aggregateMetrics } from "@/effect/telemetry/metrics"
 *
 * const stats = await Effect.runPromise(
 *   aggregateMetrics([
 *     AppMetrics.authSignInCount,
 *     AppMetrics.authSignUpCount,
 *   ])
 * )
 * console.log('Auth operations:', stats)
 * ```
 */
export const aggregateMetrics = (
  keys: string[],
): Effect.Effect<Record<string, number>> => {
  return Effect.sync(() => {
    const snapshot = registry.getCounters();
    const result: Record<string, number> = {};

    for (const key of keys) {
      result[key] = snapshot[key] || 0;
    }

    return result;
  });
};

/**
 * Record a value in a histogram for distribution tracking
 *
 * @example
 * ```ts
 * import { recordHistogram } from "@/effect/telemetry/metrics"
 *
 * const program = pipe(
 *   operation,
 *   Effect.tap((duration) => recordHistogram('auth_sign_in_duration', duration))
 * )
 * ```
 */
export const recordHistogram = (
  name: string,
  value: number,
): Effect.Effect<void> => {
  return Effect.sync(() => {
    registry.recordHistogram(name, value);
  });
};

/**
 * Get histogram statistics including percentiles
 *
 * @example
 * ```ts
 * import { getHistogramStats } from "@/effect/telemetry/metrics"
 *
 * const stats = await Effect.runPromise(getHistogramStats('auth_sign_in_duration'))
 * console.log('P95 latency:', stats?.p95)
 * ```
 */
export const getHistogramStats = (
  name: string,
): Effect.Effect<
  | {
      count: number;
      sum: number;
      avg: number;
      min: number;
      max: number;
      p50: number | undefined;
      p95: number | undefined;
      p99: number | undefined;
    }
  | undefined
> => {
  return Effect.sync(() => {
    return registry.getHistogramStats(name);
  });
};

/**
 * Get success rate for an operation
 *
 * @example
 * ```ts
 * import { getSuccessRate } from "@/effect/telemetry/metrics"
 *
 * const rate = await Effect.runPromise(
 *   getSuccessRate(AppMetrics.authSignInCount, AppMetrics.authSignInFailed)
 * )
 * console.log('Success rate:', rate, '%')
 * ```
 */
export const getSuccessRate = (
  successMetric: string,
  failureMetric: string,
): Effect.Effect<number | undefined> => {
  return Effect.sync(() => {
    return registry.getSuccessRate(successMetric, failureMetric);
  });
};

/**
 * Get comprehensive metrics dashboard
 *
 * @example
 * ```ts
 * import { getMetricsDashboard } from "@/effect/telemetry/metrics"
 *
 * const dashboard = await Effect.runPromise(getMetricsDashboard())
 * console.table(dashboard.summary)
 * ```
 */
export const getMetricsDashboard = (): Effect.Effect<{
  counters: Record<string, number>;
  gauges: Record<string, number>;
  histograms: Record<string, ReturnType<typeof registry.getHistogramStats>>;
  summary: {
    totalOperations: number;
    totalErrors: number;
    successRate: number;
    slowOperations: number;
  };
}> => {
  return Effect.sync(() => {
    const counters = registry.getCounters();
    const gauges = registry.getGauges();
    const histograms: Record<string, ReturnType<typeof registry.getHistogramStats>> = {};

    // Get histogram stats for all histograms
    for (const [name] of Object.entries(registry.getHistograms())) {
      histograms[name] = registry.getHistogramStats(name);
    }

    // Calculate summary
    const totalOperations = Object.values(counters).reduce((sum, val) => sum + val, 0);
    const totalErrors = Object.entries(counters)
      .filter(([key]) => key.includes('failed') || key.includes('error'))
      .reduce((sum, [, val]) => sum + val, 0);
    const successRate = totalOperations > 0 ? ((totalOperations - totalErrors) / totalOperations) * 100 : 100;
    const slowOperations = counters[AppMetrics.slowOperationCount] || 0;

    return {
      counters,
      gauges,
      histograms,
      summary: {
        totalOperations,
        totalErrors,
        successRate: parseFloat(successRate.toFixed(2)),
        slowOperations,
      },
    };
  });
};

/**
 * Log metrics dashboard to console (development only)
 *
 * @example
 * ```ts
 * import { logMetricsDashboard } from "@/effect/telemetry/metrics"
 *
 * // Call this periodically to see metrics in console
 * setInterval(() => {
 *   Effect.runPromise(logMetricsDashboard())
 * }, 60000) // Every minute
 * ```
 */
export const logMetricsDashboard = (): Effect.Effect<void> => {
  return Effect.gen(function* () {
    if (isDevelopment) {
      const dashboard = yield* getMetricsDashboard();

      console.log('╔════════════════════════════════════════════════════════════╗');
      console.log('║              Effect Metrics Dashboard                    ║');
      console.log('╚════════════════════════════════════════════════════════════╝');
      console.log('[Metrics Summary]', {
        'Total Operations': dashboard.summary.totalOperations,
        'Total Errors': dashboard.summary.totalErrors,
        'Success Rate': `${dashboard.summary.successRate}%`,
        'Slow Operations': dashboard.summary.slowOperations,
      });
      console.log('');

      if (Object.keys(dashboard.counters).length > 0) {
        console.log('[Counters]');
        console.table(dashboard.counters);
      }

      if (Object.keys(dashboard.gauges).length > 0) {
        console.log('[Gauges]');
        console.table(dashboard.gauges);
      }

      if (Object.keys(dashboard.histograms).length > 0) {
        console.log('[Histograms]');
        for (const [name, stats] of Object.entries(dashboard.histograms)) {
          if (stats) {
            console.log(`  ${name}:`, {
              count: stats.count,
              avg: `${stats.avg.toFixed(2)}ms`,
              min: `${stats.min}ms`,
              max: `${stats.max}ms`,
              p50: `${stats.p50?.toFixed(2)}ms`,
              p95: `${stats.p95?.toFixed(2)}ms`,
              p99: `${stats.p99?.toFixed(2)}ms`,
            });
          }
        }
      }

      console.log('╔════════════════════════════════════════════════════════════╗');
    }
  });
};

/**
 * Wrap with metrics and histogram tracking
 *
 * @example
 * ```ts
 * import { withMetricsAndHistogram } from "@/effect/telemetry/metrics"
 *
 * const program = withMetricsAndHistogram(
 *   'auth_sign_in',
 *   AppMetrics.authSignInCount,
 *   AppMetrics.authSignInFailed,
 *   authService.signIn(data)
 * )
 * ```
 */
export const withMetricsAndHistogram = <A, E, R>(
  name: string,
  successMetric: string,
  failureMetric: string,
  effect: Effect.Effect<A, E, R>,
): Effect.Effect<A, E, R> => {
  return Effect.gen(function* () {
    const startTime = Date.now();
    const histogramName = `${name}_duration`;

    // Track success or failure
    const result = yield* Effect.either(effect);

    const duration = Date.now() - startTime;

    // Record duration histogram
    yield* recordHistogram(histogramName, duration);

    // Record success/failure counters
    if (result._tag === 'Right') {
      yield* incrementMetric(successMetric);

      if (isDevelopment) {
        console.log(`[Metrics] ${name} succeeded in ${duration}ms`);
      }
    } else {
      yield* incrementMetric(failureMetric);

      if (isDevelopment) {
        console.error(`[Metrics] ${name} failed in ${duration}ms:`, result.left);
      }
    }

    // Track slow operations (> 3 seconds)
    if (duration > 3000) {
      yield* incrementMetric(AppMetrics.slowOperationCount);

      if (isDevelopment) {
        console.warn(`[Metrics] ${name} is slow (${duration}ms)`);
      }
    }

    // Re-throw error if failed
    if (result._tag === 'Left') {
      throw result.left;
    }

    return result.right;
  });
};
