import { render, fireEvent, screen } from 'test-utils';
import { ProductInfoItem } from '../index';

describe('ProductInfoItem', () => {
  const defaultProps = {
    title: 'Classic White T-Shirt',
    image: 'https://example.com/shirt.jpg',
    price: 29.99,
    quantity: 1,
    maxQuantity: 10,
    showIndicator: true,
    onAddToCart: jest.fn(),
    onQuantityChange: jest.fn(),
    onPress: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders product information correctly', () => {
    render(<ProductInfoItem {...defaultProps} />);

    expect(screen.getByTestId('product-info-item')).toBeTruthy();
    expect(screen.getByTestId('product-info-image')).toBeTruthy();
    expect(screen.getByText('Classic White T-Shirt')).toBeTruthy();
    expect(screen.getByText('$ 29.99')).toBeTruthy();
  });

  it('handles quantity changes', () => {
    render(<ProductInfoItem {...defaultProps} />);
    const quantityInput = screen.getByTestId('increase-button');

    fireEvent.press(quantityInput);
    expect(defaultProps.onQuantityChange).toHaveBeenCalled();
  });

  it('triggers onPress when item is pressed', () => {
    render(<ProductInfoItem {...defaultProps} />);

    fireEvent.press(screen.getByTestId('product-info-item'));
    expect(defaultProps.onPress).toHaveBeenCalledTimes(1);
  });

  it('triggers onAddToCart when shopping bag button is pressed', () => {
    render(<ProductInfoItem {...defaultProps} />);

    fireEvent.press(screen.getByTestId('shopping-bag-button'));
    expect(defaultProps.onAddToCart).toHaveBeenCalledTimes(1);
  });
});
