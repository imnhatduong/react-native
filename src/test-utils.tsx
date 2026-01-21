/**
 * Test Utilities
 *
 * Helper functions and wrappers for testing React components
 */

import { NavigationContainer } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, RenderOptions } from '@testing-library/react-native';
import React, { ReactElement } from 'react';

// Create a mock QueryClient
export const createMockQueryClient = () => {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });
};

// Mock user session
export const mockUser = {
  id: 'test-user-id',
  email: 'test@example.com',
  aud: 'authenticated',
  created_at: '2025-01-20T00:00:00Z',
};

// Mock session
export const mockSession = {
  access_token: 'mock-access-token',
  refresh_token: 'mock-refresh-token',
  expires_at: Date.now() + 3600000,
  user: mockUser,
};

/**
 * Wrapper with all providers needed for tests
 */
export const AllTheProviders = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const queryClient = createMockQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      <NavigationContainer>{children}</NavigationContainer>
    </QueryClientProvider>
  );
};

/**
 * Custom render function with providers
 */
export function renderWithProviders(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
) {
  return render(ui, { wrapper: AllTheProviders, ...options });
}

/**
 * Wrapper with only QueryClientProvider (for components that don't need Auth)
 */
export const QueryClientWrapper = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const queryClient = createMockQueryClient();
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

/**
 * Custom render function with only QueryClient
 */
export function renderWithQueryClient(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
) {
  return render(ui, { wrapper: QueryClientWrapper, ...options });
}

/**
 * Mock hook for useSession
 */
export const mockUseSession = () => {
  return {
    user: mockUser,
    session: mockSession,
    isLoading: false,
    isAuthenticated: true,
    signIn: jest.fn(),
    signUp: jest.fn(),
    signOut: jest.fn(),
  };
};

/**
 * Mock hook for useAuthStore
 */
export const mockUseAuthStore = (state = { user: mockUser }) => {
  return (selector: any) => selector(state);
};

/**
 * Wait for async operations to complete
 */
export const waitForAsync = () =>
  new Promise(resolve => setTimeout(resolve, 0));
