import { renderWithProviders } from '@/test-utils';
import { fireEvent } from '@testing-library/react-native';
import { ActivityIndicator } from 'react-native';
import WelcomeScreen from '../index';

import { useAuthStore } from '@/features/auth/store/auth.effect';
import { useProfileEffect } from '@/features/setting/hooks/useProfile.effect';

// Mock dependencies
const mockReplace = jest.fn();
const mockProfile = {
  id: '1',
  fullName: 'John Doe',
  avatarUrl: 'https://example.com/avatar.jpg',
};

jest.mock('expo-router', () => ({
  useRouter: () => ({
    replace: mockReplace,
  }),
}));

jest.mock('@/features/setting/hooks/useProfile.effect', () => ({
  useProfileEffect: jest.fn(),
}));

jest.mock('@/features/auth/store/auth.effect', () => ({
  useAuthStore: jest.fn(),
}));

// Mock react-native-safe-area-context
jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native');

  return {
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
    SafeAreaView: ({ children, ...props }: any) => (
      <View {...props}>{children}</View>
    ),
  };
});
describe('WelcomeScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Mock useAuthStore to return a user
    (useAuthStore as unknown as jest.Mock).mockImplementation(selector =>
      selector({
        user: { id: 'test-user-id', email: 'test@example.com' },
        session: null,
        isLoading: false,
      }),
    );
  });

  describe('Loading State', () => {
    it('should show loading indicator when profile is loading', () => {
      (useProfileEffect as jest.Mock).mockReturnValue({
        data: null,
        isLoading: true,
      });

      const { UNSAFE_getByType } = renderWithProviders(<WelcomeScreen />);
      const activityIndicator = UNSAFE_getByType(ActivityIndicator);

      expect(activityIndicator).toBeTruthy();
    });
  });

  describe('Rendering', () => {
    beforeEach(() => {
      (useProfileEffect as jest.Mock).mockReturnValue({
        data: mockProfile,
        isLoading: false,
      });
    });

    it('should render without crashing', () => {
      const { getByText } = renderWithProviders(<WelcomeScreen />);
      expect(getByText('Welcome')).toBeTruthy();
    });

    it('should render welcome message', () => {
      const { getByText } = renderWithProviders(<WelcomeScreen />);
      expect(getByText('Welcome')).toBeTruthy();
    });

    it('should render user full name', () => {
      const { getByText } = renderWithProviders(<WelcomeScreen />);
      expect(getByText('John Doe')).toBeTruthy();
    });

    it('should render avatar', () => {
      const { getByTestId } = renderWithProviders(<WelcomeScreen />);
      expect(getByTestId('avatar-container')).toBeTruthy();
    });

    it('should render "Explore Movies" button', () => {
      const { getByText } = renderWithProviders(<WelcomeScreen />);
      expect(getByText('Explore Movies')).toBeTruthy();
    });
  });

  describe('Navigation', () => {
    beforeEach(() => {
      (useProfileEffect as jest.Mock).mockReturnValue({
        data: mockProfile,
        isLoading: false,
      });
    });

    it('should navigate to home when "Explore Movies" button is pressed', () => {
      const { getByLabelText } = renderWithProviders(<WelcomeScreen />);
      const exploreButton = getByLabelText('Explore movies');

      fireEvent.press(exploreButton);

      expect(mockReplace).toHaveBeenCalledWith('/(main)/(tabs)');
    });
  });

  describe('Accessibility', () => {
    beforeEach(() => {
      (useProfileEffect as jest.Mock).mockReturnValue({
        data: mockProfile,
        isLoading: false,
      });
    });

    it('should have correct accessibility hints', () => {
      const { getByLabelText } = renderWithProviders(<WelcomeScreen />);
      const button = getByLabelText('Explore movies');

      expect(button.props.accessibilityHint).toBe(
        'Explore Movies and continues to the home screen',
      );
    });
  });

  describe('Profile Data', () => {
    it('should display profile full name when available', () => {
      (useProfileEffect as jest.Mock).mockReturnValue({
        data: mockProfile,
        isLoading: false,
      });

      const { getByText } = renderWithProviders(<WelcomeScreen />);
      expect(getByText('John Doe')).toBeTruthy();
    });

    it('should handle missing profile data', () => {
      (useProfileEffect as jest.Mock).mockReturnValue({
        data: null,
        isLoading: false,
      });

      const { getByText } = renderWithProviders(<WelcomeScreen />);
      expect(getByText('Welcome')).toBeTruthy();
    });
  });
});
