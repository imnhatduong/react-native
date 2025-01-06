import { render, fireEvent, screen } from 'test-utils';
import { PaymentCardBar } from '../index';

describe('PaymentCardBar', () => {
  const defaultProps = {
    cardNumber: '4242 4242 4242 4242',
    onEdit: jest.fn(),
  };

  it('renders payment card bar correctly', () => {
    render(<PaymentCardBar {...defaultProps} />);

    expect(screen.getByText('Payment')).toBeTruthy();
    expect(screen.getByText('**** **** **** 4242')).toBeTruthy();
    expect(screen.getByTestId('edit-button')).toBeTruthy();
  });

  it('calls onEdit when edit button is pressed', () => {
    render(<PaymentCardBar {...defaultProps} />);

    fireEvent.press(screen.getByTestId('edit-button'));
    expect(defaultProps.onEdit).toHaveBeenCalledTimes(1);
  });
});
