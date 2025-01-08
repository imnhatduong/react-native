import { render, fireEvent, screen } from 'test-utils';
import { NotificationsSettings } from '../index';

describe('NotificationsSettings', () => {
  const mockHandlers = {
    onSalesChange: jest.fn(),
    onNewArrivalsChange: jest.fn(),
    onDeliveryStatusChange: jest.fn(),
  };

  const notificationItems = [
    {
      key: 'sales',
      label: 'Sales',
      enabled: false,
      disabled: false,
      onChange: mockHandlers.onSalesChange,
    },
    {
      key: 'newArrivals',
      label: 'New arrivals',
      enabled: false,
      disabled: false,
      onChange: mockHandlers.onNewArrivalsChange,
    },
    {
      key: 'deliveryStatus',
      label: 'Delivery status changes',
      enabled: false,
      disabled: true,
      onChange: mockHandlers.onDeliveryStatusChange,
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all notification settings', () => {
    render(<NotificationsSettings notifications={notificationItems} />);

    expect(screen.getByText('Notifications')).toBeTruthy();
    expect(screen.getByText('Sales')).toBeTruthy();
    expect(screen.getByText('New arrivals')).toBeTruthy();
    expect(screen.getByText('Delivery status changes')).toBeTruthy();
  });

  it('calls onSalesChange when sales switch is toggled', () => {
    render(<NotificationsSettings notifications={notificationItems} />);

    const salesSwitch = screen.getAllByTestId('switch')[0];
    fireEvent(salesSwitch, 'valueChange', true);

    expect(mockHandlers.onSalesChange).toHaveBeenCalledWith(true);
  });

  it('calls onNewArrivalsChange when new arrivals switch is toggled', () => {
    render(<NotificationsSettings notifications={notificationItems} />);

    const newArrivalsSwitch = screen.getAllByTestId('switch')[1];
    fireEvent(newArrivalsSwitch, 'valueChange', true);

    expect(mockHandlers.onNewArrivalsChange).toHaveBeenCalledWith(true);
  });
});
