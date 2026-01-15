/**
 * Schedule Utilities for Effect
 *
 * Pre-configured schedules for retries and recurring tasks
 *
 * @see https://effect.website/docs/scheduling/introduction
 */

import { Schedule } from 'effect';

/**
 * Exponential backoff schedule for retries
 *
 * Starts at 100ms and doubles each time
 *
 * @example
 * ```ts
 * Effect.retry(
 *   myEffect,
 *   retrySchedule
 * )
 * ```
 */
export const retrySchedule = Schedule.exponential('100 millis');

/**
 * Fibonacci backoff schedule
 *
 * An alternative to exponential backoff that grows more slowly
 *
 * @example
 * ```ts
 * Effect.retry(
 *   myEffect,
 *   fibonacciRetrySchedule
 * )
 * ```
 */
export const fibonacciRetrySchedule = Schedule.fibonacci('500 millis');

/**
 * Fixed delay schedule
 *
 * Retries with a fixed delay between attempts
 *
 * @example
 * ```ts
 * Effect.retry(
 *   myEffect,
 *   fixedDelaySchedule
 * )
 * ```
 */
export const fixedDelaySchedule = Schedule.fixed('1 second');

/**
 * Capped exponential schedule
 *
 * Retries with exponential backoff but caps at a maximum duration
 *
 * @example
 * ```ts
 * Effect.retry(
 *   myEffect,
 *   cappedExponentialSchedule
 * )
 * ```
 */
export const cappedExponentialSchedule = Schedule.exponential(
  '100 millis',
).pipe(Schedule.upTo('10 seconds'));
