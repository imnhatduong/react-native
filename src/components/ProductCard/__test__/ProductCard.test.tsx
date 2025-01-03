import { render, fireEvent, screen } from 'test-utils';
import { ProductCard } from '../index';
import { formatCurrency } from '@/utils';

const mockProps = {
  title: 'Minimal Chair',
  price: 250.0,
  image: 'https://example.com/chair.jpg',
  onPress: jest.fn(),
};

describe('ProductCard', () => {
  it('should render properly', () => {
    const { toJSON } = render(<ProductCard {...mockProps} />);
    expect(toJSON()).toMatchSnapshot();
  });

  it('renders correctly with all props', () => {
    render(<ProductCard {...mockProps} />);

    expect(screen.getByTestId('product-card')).toBeTruthy();
    expect(screen.getByTestId('product-image')).toBeTruthy();
    expect(screen.getByTestId('shopping-bag-button')).toBeTruthy();
    expect(screen.getByText('Minimal Chair')).toBeTruthy();
    expect(screen.getByText(formatCurrency(250))).toBeTruthy();
  });

  it('calls onPress when product card is pressed', () => {
    render(<ProductCard {...mockProps} />);

    fireEvent.press(screen.getByTestId('product-card'));
    expect(mockProps.onPress).toHaveBeenCalledTimes(1);
  });

  it('renders correct image source', () => {
    render(<ProductCard {...mockProps} />);

    const image = screen.getByTestId('product-image');
    expect(image.props.source.uri).toBe(mockProps.image);
  });

  it('formats price correctly', () => {
    const propsWithDecimal = {
      ...mockProps,
      price: 299.99,
    };

    render(<ProductCard {...propsWithDecimal} />);
    expect(screen.getByText('$ 299.99')).toBeTruthy();
  });
});
