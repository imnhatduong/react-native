import { render, fireEvent, screen } from 'test-utils';
import { OrderCard } from '../index';
import { OrderStatus } from '@/interfaces';

describe('OrderCard', () => {
  const defaultProps = {
    title: 'Order #12345',
    createdDate: '2024-01-15T10:30:00',
    quantity: 2,
    totalAmount: 299.99,
    status: OrderStatus.PROCESSING,
    onDetailOrder: jest.fn(),
  };

  beforeEach(() => {
    defaultProps.onDetailOrder.mockClear();
  });

  it('renders order information correctly', () => {
    render(<OrderCard {...defaultProps} />);

    expect(screen.getByText('Order #12345')).toBeTruthy();
    expect(screen.getByText('02')).toBeTruthy();
    expect(screen.getByText('$299.99')).toBeTruthy();
    expect(screen.getByText('Processing')).toBeTruthy();
  });

  it('formats date correctly', () => {
    render(<OrderCard {...defaultProps} />);
    expect(screen.getByText('15/01/2024')).toBeTruthy();
  });

  it('calls onDetailOrder when detail button is pressed', () => {
    render(<OrderCard {...defaultProps} />);

    fireEvent.press(screen.getByText('Detail'));
    expect(defaultProps.onDetailOrder).toHaveBeenCalledTimes(1);
  });

  it('displays quantity with leading zero', () => {
    const props = { ...defaultProps, quantity: 5 };
    render(<OrderCard {...props} />);
    expect(screen.getByText('05')).toBeTruthy();
  });
});
