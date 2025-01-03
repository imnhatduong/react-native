import { render, screen } from 'test-utils';
import { OrderInfo } from '../index';
import { formatCurrency } from '@/utils';

describe('OrderInfo', () => {
  const defaultProps = {
    order: 100,
    delivery: 10,
    discount: 20,
  };

  it('should render properly', () => {
    const { toJSON } = render(<OrderInfo {...defaultProps} />);
    expect(toJSON()).toMatchSnapshot();
  });

  it('renders correctly with all values', () => {
    render(<OrderInfo {...defaultProps} />);

    expect(screen.getByText('Order:')).toBeTruthy();
    expect(screen.getByText(formatCurrency(defaultProps.order))).toBeTruthy();

    expect(screen.getByText('Delivery:')).toBeTruthy();
    expect(
      screen.getByText(formatCurrency(defaultProps.delivery)),
    ).toBeTruthy();

    expect(screen.getByText('Discount:')).toBeTruthy();
    expect(
      screen.getByText(`-${formatCurrency(defaultProps.discount)}`),
    ).toBeTruthy();

    const total =
      defaultProps.order + defaultProps.delivery - defaultProps.discount;
    expect(screen.getByText('Total:')).toBeTruthy();
    expect(screen.getByText(formatCurrency(total))).toBeTruthy();
  });

  it('renders correctly without discount', () => {
    const propsWithoutDiscount = {
      order: 100,
      delivery: 10,
    };

    render(<OrderInfo {...propsWithoutDiscount} />);

    expect(screen.queryByText('Discount:')).toBeNull();

    const total = propsWithoutDiscount.order + propsWithoutDiscount.delivery;
    expect(screen.getByText(formatCurrency(total))).toBeTruthy();
  });

  it('calculates total correctly with discount', () => {
    render(<OrderInfo {...defaultProps} />);

    const total =
      defaultProps.order + defaultProps.delivery - defaultProps.discount;
    expect(screen.getByText(formatCurrency(total))).toBeTruthy();
  });

  it('calculates total correctly without discount', () => {
    const propsWithoutDiscount = {
      order: 100,
      delivery: 10,
    };

    render(<OrderInfo {...propsWithoutDiscount} />);

    const total = propsWithoutDiscount.order + propsWithoutDiscount.delivery;
    expect(screen.getByText(formatCurrency(total))).toBeTruthy();
  });
});
