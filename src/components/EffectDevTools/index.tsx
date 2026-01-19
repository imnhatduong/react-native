/**
 * Effect Dev Tools Component
 *
 * Development-only component for debugging Effect programs in real-time.
 * Shows traces, metrics, and performance data.
 *
 * Matches the app's component architecture with memo, Typo, and Uniwind styling.
 *
 * @example
 * ```tsx
 * import { EffectDevTools } from "@/components/EffectDevTools"
 *
 * export default function Layout() {
 *   return (
 *     <>
 *       <EffectDevTools />
 *       {children}
 *     </>
 *   )
 * }
 * ```
 */

import { memo, useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

// Components
import { Typo } from '@/components/Typo';

// Utils
import { cn } from '@/utils/cn';

// Store
import { devToolsStore } from './store';
import type { TraceEvent, MetricData } from './store';

// Only show in development
const isDevelopment = __DEV__;

export const EffectDevTools = memo(() => {
  const [isVisible, setIsVisible] = useState(false);
  const [traces, setTraces] = useState<TraceEvent[]>([]);
  const [metrics, setMetrics] = useState<MetricData[]>([]);
  const [selectedTab, setSelectedTab] = useState<'traces' | 'metrics'>(
    'traces',
  );

  // Subscribe to store updates
  useEffect(() => {
    if (!isDevelopment) return;

    // Initial load
    setTraces(devToolsStore.getTraces());
    setMetrics(devToolsStore.getMetrics());

    // Subscribe to updates
    const unsubscribe = devToolsStore.subscribe(() => {
      setTraces([...devToolsStore.getTraces()]);
      setMetrics([...devToolsStore.getMetrics()]);
    });

    return unsubscribe;
  }, []);

  // Don't render in production
  if (!isDevelopment) {
    return null;
  }

  return (
    <>
      {/* Floating toggle button */}
      <Pressable
        className={cn(
          'absolute bottom-5 right-5 z-50',
          'h-14 w-14 rounded-full items-center justify-center',
          'bg-primary shadow-lg',
          isVisible ? 'bg-red-500' : 'bg-primary',
        )}
        onPress={() => setIsVisible(!isVisible)}
      >
        <Typo className="text-white text-2xl">{isVisible ? '✕' : '⚡'}</Typo>
      </Pressable>

      {/* Dev tools panel */}
      {isVisible && (
        <View className="absolute inset-0 z-40 items-center justify-center bg-black/50">
          <View className="w-[90%] h-[80%] rounded-xl overflow-hidden bg-bg-dark">
            {/* Header */}
            <View className="flex flex-row items-center justify-between p-4 border-b border-border">
              <Typo weight="semibold" size="lg">
                Effect Dev Tools
              </Typo>
              <Pressable onPress={() => setIsVisible(false)}>
                <Typo className="text-gray-400 text-2xl">✕</Typo>
              </Pressable>
            </View>

            {/* Tabs */}
            <View className="flex flex-row border-b border-border">
              <Pressable
                className={cn(
                  'flex-1 py-3 items-center',
                  'border-b-2',
                  selectedTab === 'traces'
                    ? 'border-primary'
                    : 'border-transparent',
                )}
                onPress={() => setSelectedTab('traces')}
              >
                <Typo
                  weight="medium"
                  className={cn(
                    selectedTab === 'traces' ? 'text-primary' : 'text-gray-400',
                  )}
                >
                  Traces ({traces.length})
                </Typo>
              </Pressable>
              <Pressable
                className={cn(
                  'flex-1 py-3 items-center',
                  'border-b-2',
                  selectedTab === 'metrics'
                    ? 'border-primary'
                    : 'border-transparent',
                )}
                onPress={() => setSelectedTab('metrics')}
              >
                <Typo
                  weight="medium"
                  className={cn(
                    selectedTab === 'metrics'
                      ? 'text-primary'
                      : 'text-gray-400',
                  )}
                >
                  Metrics ({metrics.length})
                </Typo>
              </Pressable>
            </View>

            {/* Content */}
            <ScrollView className="flex-1">
              {selectedTab === 'traces' ? (
                <TracesList traces={traces} />
              ) : (
                <MetricsList metrics={metrics} />
              )}
            </ScrollView>

            {/* Footer */}
            <View className="flex flex-row p-4 border-t border-border bg-bg-dark/50">
              <Pressable
                className="flex-1 py-3 mx-1 rounded-lg bg-primary items-center"
                onPress={() => {
                  devToolsStore.clear();
                }}
              >
                <Typo weight="medium" className="text-white">
                  Clear All
                </Typo>
              </Pressable>
              <Pressable
                className="flex-1 py-3 mx-1 rounded-lg bg-primary items-center"
                onPress={() => {
                  // Export data to console
                  console.log('[Effect Dev Tools] Export:', {
                    traces: devToolsStore.getTraces(),
                    metrics: devToolsStore.getMetrics(),
                  });
                }}
              >
                <Typo weight="medium" className="text-white">
                  Export
                </Typo>
              </Pressable>
            </View>
          </View>
        </View>
      )}
    </>
  );
});

EffectDevTools.displayName = 'EffectDevTools';

const TracesList = memo(({ traces }: { traces: TraceEvent[] }) => {
  if (traces.length === 0) {
    return (
      <View className="p-8 items-center">
        <Typo weight="semibold" className="text-white mb-2">
          No traces yet
        </Typo>
        <Typo className="text-gray-400 text-center">
          Effect traces will appear here as they execute
        </Typo>
      </View>
    );
  }

  return (
    <View className="p-4">
      {traces.map(trace => {
        // Determine status color and icon
        const statusColor =
          trace.status === 'success'
            ? 'text-green-500'
            : trace.status === 'error'
            ? 'text-red-500'
            : trace.status === 'warning'
            ? 'text-yellow-500'
            : 'text-gray-400';

        const borderColor =
          trace.status === 'success'
            ? 'border-l-green-500'
            : trace.status === 'error'
            ? 'border-l-red-500'
            : trace.status === 'warning'
            ? 'border-l-yellow-500'
            : 'border-l-gray-500';

        const statusIcon =
          trace.status === 'success'
            ? '✓'
            : trace.status === 'error'
            ? '✕'
            : trace.status === 'warning'
            ? '⚠'
            : '○';

        return (
          <View
            key={trace.id}
            className={cn(
              'mb-2 p-3 rounded-lg bg-bg-card border-l-4',
              borderColor,
            )}
          >
            <View className="flex flex-row items-center justify-between mb-2">
              <Typo weight="semibold" className="text-white flex-1">
                {trace.name}
              </Typo>
              <View className="flex flex-row items-center gap-2">
                <Typo
                  size="xs"
                  weight="medium"
                  className={statusColor}
                >
                  {statusIcon}
                </Typo>
                <Typo
                  size="xs"
                  weight="medium"
                  className={statusColor}
                >
                  {trace.status.toUpperCase()}
                </Typo>
              </View>
            </View>

            <View className="flex flex-row items-center justify-between mb-1">
              <Typo size="xs" className="text-gray-400">
                Duration: {trace.duration}ms
              </Typo>
              <Typo size="xs" className="text-gray-500">
                {trace.timestamp.toLocaleTimeString()}
              </Typo>
            </View>

            {trace.error && (
              <View className="mt-2 p-2 bg-red-500/10 rounded">
                <Typo size="xs" className="text-red-500" weight="medium">
                  Error: {trace.error}
                </Typo>
              </View>
            )}

            {trace.attributes && Object.keys(trace.attributes).length > 0 && (
              <View className="mt-2">
                <Typo size="xs" className="text-gray-500 mb-1">
                  Attributes:
                </Typo>
                {Object.entries(trace.attributes).map(([key, value]) => (
                  <Typo key={key} size="xs" className="text-gray-400">
                    • {key}: {String(value)}
                  </Typo>
                ))}
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
});

TracesList.displayName = 'TracesList';

const MetricsList = memo(({ metrics }: { metrics: MetricData[] }) => {
  if (metrics.length === 0) {
    return (
      <View className="p-8 items-center">
        <Typo weight="semibold" className="text-white mb-2">
          No metrics yet
        </Typo>
        <Typo className="text-gray-400 text-center">
          Effect metrics will appear here as they&apos;re recorded
        </Typo>
      </View>
    );
  }

  return (
    <View className="p-4">
      {metrics.map((metric, index) => (
        <View
          key={index}
          className="mb-2 p-3 rounded-lg bg-bg-card flex flex-row items-center justify-between"
        >
          <Typo weight="medium" className="text-white flex-1">
            {metric.name}
          </Typo>
          <Typo weight="semibold" size="xl" className="text-primary">
            {metric.value}
          </Typo>
          <Typo size="4xs" className="text-gray-500 ml-2">
            {metric.type}
          </Typo>
        </View>
      ))}
    </View>
  );
});

MetricsList.displayName = 'MetricsList';
