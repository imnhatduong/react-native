/**
 * Effect Dev Tools Store
 *
 * Global store for capturing trace and metric data from Effect operations.
 * This connects the console logs to the UI components.
 *
 * @example
 * ```ts
 * import { devToolsStore } from "@/components/EffectDevTools/store"
 *
 * // Subscribe to updates
 * devToolsStore.subscribe(() => {
 *   console.log('Traces:', devToolsStore.getTraces())
 * })
 * ```
 */

import { Effect } from 'effect';

export interface TraceEvent {
  id: string;
  name: string;
  status: 'success' | 'error' | 'pending' | 'warning';
  duration: number;
  timestamp: Date;
  error?: string;
  attributes?: Record<string, unknown>;
}

export interface MetricData {
  name: string;
  value: number;
  type: 'counter' | 'gauge' | 'histogram';
  unit?: string;
}

type Listener = () => void;

class DevToolsStore {
  private traces: TraceEvent[] = [];
  private metrics: MetricData[] = [];
  private listeners: Listener[] = [];
  private originalConsoleLog = console.log;
  private originalConsoleWarn = console.warn;
  private originalConsoleError = console.error;
  private isIntercepting = false;

  /**
   * Start intercepting console logs to capture Effect telemetry
   */
  startIntercepting() {
    if (this.isIntercepting) return;
    this.isIntercepting = true;

    const self = this;

    // Intercept console.log
    console.log = (...args: any[]) => {
      self.originalConsoleLog.apply(console, args);
      self.parseLog(args);
    };

    // Intercept console.warn
    console.warn = (...args: any[]) => {
      self.originalConsoleWarn.apply(console, args);
      self.parseLog(args);
    };

    // Intercept console.error
    console.error = (...args: any[]) => {
      self.originalConsoleError.apply(console, args);
      self.parseLog(args);
    };
  }

  /**
   * Stop intercepting and restore original console methods
   */
  stopIntercepting() {
    if (!this.isIntercepting) return;
    this.isIntercepting = false;

    console.log = this.originalConsoleLog;
    console.warn = this.originalConsoleWarn;
    console.error = this.originalConsoleError;
  }

  /**
   * Parse console logs and extract Effect telemetry data
   */
  private parseLog(args: any[]) {
    const message = args[0];
    if (typeof message !== 'string') return;

    // Parse: [Trace Completed] Sign In in 856ms
    if (message.includes('[Trace Completed]')) {
      const match = message.match(/\[Trace Completed\] (.+?) in (\d+)ms/);
      if (match) {
        const [, name, duration] = match;
        const data = args[1] as any;
        this.addTrace({
          id: `trace_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
          name: name.trim(),
          status: 'success',
          duration: parseInt(duration, 10),
          timestamp: new Date(),
          attributes: data?.attributes,
        });
      }
    }

    // Parse: [Trace Starting]
    if (message.includes('[Trace Starting]')) {
      const match = message.match(/\[Trace Starting\] (.+?)(?:\s|$)/);
      if (match) {
        const [, name] = match;
        // Add as pending trace
        this.addTrace({
          id: `trace_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
          name: name.trim(),
          status: 'pending',
          duration: 0,
          timestamp: new Date(),
        });
      }
    }

    // Parse: [Trace Slow Operation]
    if (message.includes('[Trace Slow Operation]')) {
      const match = message.match(/\[Trace Slow Operation\] (.+?) in (\d+)ms/);
      if (match) {
        const [, name, duration] = match;
        this.addTrace({
          id: `trace_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
          name: name.trim(),
          status: 'warning',
          duration: parseInt(duration, 10),
          timestamp: new Date(),
          error: 'Slow operation (>3s)',
        });
      }
    }

    // Parse: [Metrics] succeeded
    if (message.includes('[Metrics]') && message.includes('succeeded')) {
      const match = message.match(/\[Metrics\] (.+?) succeeded in (\d+)ms/);
      if (match) {
        const [, name, duration] = match;
        this.addTrace({
          id: `trace_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
          name: name.trim(),
          status: 'success',
          duration: parseInt(duration, 10),
          timestamp: new Date(),
        });
      }
    }

    // Parse: [Metrics] failed
    if (message.includes('[Metrics]') && message.includes('failed')) {
      const match = message.match(/\[Metrics\] (.+?) failed in (\d+)ms/);
      if (match) {
        const [, name, duration] = match;
        const errorData = args[1];
        this.addTrace({
          id: `trace_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
          name: name.trim(),
          status: 'error',
          duration: parseInt(duration, 10),
          timestamp: new Date(),
          error: this.extractErrorMessage(errorData),
        });
      }
    }

    // Parse: [Metric]
    if (message.includes('[Metric]')) {
      const match = message.match(/\[Metric\] (.+?): (\d+)(?: \((.+)\))?/);
      if (match) {
        const [, name, value] = match;
        this.addMetric({
          name,
          value: parseInt(value, 10),
          type: 'counter',
        });
      }
    }

    // Parse: [Histogram]
    if (message.includes('[Histogram]')) {
      const match = message.match(/\[Histogram\] (.+?): (\d+)ms/);
      if (match) {
        const [, name, value] = match;
        this.addMetric({
          name,
          value: parseInt(value, 10),
          type: 'histogram',
          unit: 'ms',
        });
      }
    }
  }

  /**
   * Extract error message from various error types
   */
  private extractErrorMessage(error: unknown): string {
    if (typeof error === 'string') return error;
    if (error instanceof Error) return error.message;
    if (error && typeof error === 'object' && 'message' in error) {
      return String(error.message);
    }
    return 'Unknown error';
  }

  /**
   * Add a trace event
   */
  addTrace(trace: TraceEvent) {
    // Remove existing pending trace with same name
    this.traces = this.traces.filter(t => t.name !== trace.name || t.status !== 'pending');
    this.traces.unshift(trace);

    // Keep only last 50 traces
    if (this.traces.length > 50) {
      this.traces = this.traces.slice(0, 50);
    }

    this.notify();
  }

  /**
   * Add a metric
   */
  addMetric(metric: MetricData) {
    // Update existing metric or add new one
    const existingIndex = this.metrics.findIndex(m => m.name === metric.name);
    if (existingIndex >= 0) {
      this.metrics[existingIndex] = metric;
    } else {
      this.metrics.unshift(metric);
    }

    // Keep only last 100 metrics
    if (this.metrics.length > 100) {
      this.metrics = this.metrics.slice(0, 100);
    }

    this.notify();
  }

  /**
   * Get all traces
   */
  getTraces(): TraceEvent[] {
    return this.traces;
  }

  /**
   * Get all metrics
   */
  getMetrics(): MetricData[] {
    return this.metrics;
  }

  /**
   * Clear all data
   */
  clear() {
    this.traces = [];
    this.metrics = [];
    this.notify();
  }

  /**
   * Subscribe to updates
   */
  subscribe(listener: Listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * Notify all listeners
   */
  private notify() {
    this.listeners.forEach(listener => listener());
  }
}

/**
 * Global singleton instance
 */
export const devToolsStore = new DevToolsStore();

/**
 * Start intercepting console logs in development
 */
if (__DEV__) {
  devToolsStore.startIntercepting();
}
