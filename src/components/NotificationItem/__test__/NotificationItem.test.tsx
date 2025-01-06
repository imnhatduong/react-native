import { render, fireEvent, screen } from 'test-utils';
import { NotificationItem } from '../index';

describe('NotificationItem', () => {
  const defaultProps = {
    title: 'Test Title',
    message: 'Test Message',
    isRead: false,
    onPress: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders notification item with required props', () => {
    render(<NotificationItem {...defaultProps} />);

    expect(screen.getByText('Test Title')).toBeTruthy();
    expect(screen.getByText('Test Message')).toBeTruthy();
    expect(screen.getByText('New')).toBeTruthy();
  });

  it('renders image when provided', () => {
    render(
      <NotificationItem
        {...defaultProps}
        image="https://example.com/image.jpg"
      />,
    );

    expect(screen.getByTestId('notification-image')).toBeTruthy();
  });

  it('does not render image for secondary variant', () => {
    render(
      <NotificationItem
        {...defaultProps}
        variant="secondary"
        image="https://example.com/image.jpg"
      />,
    );

    expect(screen.queryByTestId('notification-image')).toBeNull();
  });

  it('shows HOT! tag for secondary variant', () => {
    render(<NotificationItem {...defaultProps} variant="secondary" />);

    expect(screen.getByText('HOT!')).toBeTruthy();
  });

  it('shows indicator when showIndicator is true', () => {
    render(<NotificationItem {...defaultProps} showIndicator />);

    expect(screen.getByTestId('notification-indicator')).toBeTruthy();
  });

  it('does not show New tag when isRead is true', () => {
    render(<NotificationItem {...defaultProps} isRead />);

    expect(screen.queryByText('New')).toBeNull();
  });

  it('calls onPress when notification is pressed', () => {
    render(<NotificationItem {...defaultProps} />);

    fireEvent.press(screen.getByTestId('notification-item'));
    expect(defaultProps.onPress).toHaveBeenCalledTimes(1);
  });
});
