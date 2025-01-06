import { render, fireEvent, screen } from 'test-utils';
import { PaymentForm } from '../index';

describe('PaymentForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all form elements correctly', () => {
    render(<PaymentForm />);

    expect(screen.getByText('CardHolder Name')).toBeTruthy();
    expect(screen.getByText('Card Number')).toBeTruthy();
    expect(screen.getByText('CVV')).toBeTruthy();
    expect(screen.getByText('Expiration Date')).toBeTruthy();
    expect(screen.getByText('ADD NEW CARD')).toBeTruthy();
  });

  it('handles cardholder name input changes', () => {
    render(<PaymentForm />);

    const cardholderNameInput = screen.getByTestId('cardholder-name-input');
    fireEvent.changeText(cardholderNameInput, 'John Doe');
    expect(cardholderNameInput.props.value).toBe('John Doe');
  });

  it('handles card number input changes', () => {
    render(<PaymentForm />);

    const cardNumberInput = screen.getByTestId('card-number-input');
    fireEvent.changeText(cardNumberInput, '4111111111111111');
    expect(cardNumberInput.props.value).toBe('4111111111111111');
  });

  it('handles CVV input changes', () => {
    render(<PaymentForm />);

    const cvvInput = screen.getByTestId('cvv-input');
    fireEvent.changeText(cvvInput, '123');
    expect(cvvInput.props.value).toBe('123');
  });

  it('handles expiration date input changes', () => {
    render(<PaymentForm />);

    const expirationDateInput = screen.getByTestId('expiration-date-input');
    fireEvent.changeText(expirationDateInput, '12/25');
    expect(expirationDateInput.props.value).toBe('12/25');
  });

  it('displays card image correctly', () => {
    render(<PaymentForm />);

    const cardImage = screen.getByTestId('card-image');
    expect(cardImage).toBeTruthy();
  });

  it('renders submit button with correct text', () => {
    render(<PaymentForm />);

    const submitButton = screen.getByText('ADD NEW CARD');
    expect(submitButton).toBeTruthy();
  });
});
