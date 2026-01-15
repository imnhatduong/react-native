/**
 * Retry & Timeout Utilities for Effect
 *
 * Common patterns for adding resilience to Effect programs
 *
 * @see https://effect.website/docs/error-management/retrying
 * @see https://effect.website/docs/error-management/timing-out
 */

import { Schedule } from 'effect';

/**
 * Common retry schedules you can use
 *
 * @example
 * ```ts
 * import { RetrySchedules } from "@/effect/utils"
 * import { Effect } from "effect"
 *
 * // Retry with exponential backoff
 * const program = myEffect.pipe(
 *   Effect.retry(RetrySchedules.exponential)
 * )
 *
 * // Retry with timeout
 * const program2 = myEffect.pipe(
 *   Effect.retry(RetrySchedules.fibonacci),
 *   Effect.timeout("5 seconds")
 * )
 * ```
 */
export const RetrySchedules = {
  /** Exponential backoff starting at 100ms */
  exponential: Schedule.exponential('100 millis'),

  /** Fibonacci backoff starting at 500ms */
  fibonacci: Schedule.fibonacci('500 millis'),

  /** Fixed delay of 1 second */
  fixed: Schedule.spaced('1 second'),

  /** Exponential with 10 second cap */
  capped: Schedule.exponential('100 millis').pipe(Schedule.upTo('10 seconds')),
} as const;
