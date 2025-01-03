import { render, screen } from 'test-utils';
import { ShippingAddressForm } from '../index';

describe('ShippingAddressForm', () => {
  it('renders all form fields correctly', () => {
    render(<ShippingAddressForm />);

    expect(screen.getByTestId('fullName')).toBeTruthy();
    expect(screen.getByTestId('address')).toBeTruthy();
    expect(screen.getByTestId('zip-code')).toBeTruthy();
    expect(screen.getByTestId('country')).toBeTruthy();
    expect(screen.getByTestId('city')).toBeTruthy();
    expect(screen.getByTestId('district')).toBeTruthy();
  });

  it('renders submit button', () => {
    render(<ShippingAddressForm />);
    expect(screen.getByText('SAVE ADDRESS')).toBeTruthy();
  });
});
