import { render, screen, fireEvent } from 'test-utils';
import { ShippingAddressItem } from '../index';

describe('ShippingAddressItem', () => {
  const defaultProps = {
    name: 'Bruno Fernandes',
    address: "25 rue Robert Latouche, Nice, 06200, Côte D'azur, France",
    onEdit: jest.fn(),
  };

  it('should render properly', () => {
    const { toJSON } = render(<ShippingAddressItem {...defaultProps} />);
    expect(toJSON()).toMatchSnapshot();
  });

  it('renders shipping address item correctly', () => {
    render(<ShippingAddressItem {...defaultProps} />);

    expect(screen.getByTestId('name')).toBeTruthy();
    expect(screen.getByTestId('address')).toBeTruthy();
  });

  it('calls onEdit when edit button is pressed', () => {
    render(<ShippingAddressItem {...defaultProps} />);

    const editButton = screen.getByTestId('edit-button');
    fireEvent.press(editButton);

    expect(defaultProps.onEdit).toHaveBeenCalledTimes(1);
  });
});
