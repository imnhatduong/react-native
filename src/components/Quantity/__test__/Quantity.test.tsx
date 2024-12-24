import { render, fireEvent, act, screen } from 'test-utils';
import { Quantity } from '../index';

jest.mock('@/assets/icons', () => ({
  SmallLineIcon: 'SmallLineIcon',
  SmallPlusIcon: 'SmallPlusIcon',
}));

describe('Quantity', () => {
  it('should render properly', () => {
    const { toJSON } = render(<Quantity />);
    expect(toJSON()).toMatchSnapshot();
  });

  it('renders correctly with default props', () => {
    render(<Quantity />);
    const quantity = screen.getByTestId('quantity');
    expect(quantity).toBeTruthy();
  });

  it('displays formatted quantity with leading zero', () => {
    render(<Quantity value={5} />);
    expect(screen.getByText('05')).toBeTruthy();
  });

  it('increases quantity when plus button is pressed', async () => {
    const onValueChange = jest.fn();
    render(<Quantity value={0} onValueChange={onValueChange} />);

    const increaseButton = screen.getByTestId('increase-button');
    await act(async () => {
      fireEvent.press(increaseButton);
    });

    expect(onValueChange).toHaveBeenCalledWith(1);
  });

  it('decreases quantity when minus button is pressed', async () => {
    const onValueChange = jest.fn();
    render(<Quantity value={5} onValueChange={onValueChange} />);

    await act(async () => {
      fireEvent.press(screen.getByTestId('decrease-button'));
    });

    expect(onValueChange).toHaveBeenCalledWith(4);
  });

  it('respects maxQuantity limit', async () => {
    const onValueChange = jest.fn();
    render(
      <Quantity value={4} maxQuantity={5} onValueChange={onValueChange} />,
    );

    const increaseButton = screen.getByTestId('increase-button');

    await act(async () => {
      fireEvent.press(increaseButton);
    });
    expect(onValueChange).toHaveBeenCalledWith(5);

    await act(async () => {
      fireEvent.press(increaseButton);
    });
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });
});
