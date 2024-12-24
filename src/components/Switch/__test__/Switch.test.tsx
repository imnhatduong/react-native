import { render, screen, fireEvent, act } from 'test-utils';
import { Switch } from '../index';

describe('Switch', () => {
  it('should render properly', () => {
    const { toJSON } = render(<Switch />);
    expect(toJSON()).toMatchSnapshot();
  });

  it('renders correctly with default props', () => {
    render(<Switch />);
    const switchComponent = screen.getByTestId('switch');
    expect(switchComponent).toBeTruthy();
  });

  it('toggles value when pressed', async () => {
    const onValueChange = jest.fn();
    render(<Switch value={false} onValueChange={onValueChange} />);

    const switchComponent = screen.getByTestId('switch');
    await act(async () => {
      fireEvent.press(switchComponent);

      expect(onValueChange).toHaveBeenCalledWith(true);
    });
  });

  it('does not toggle when disabled', async () => {
    const onValueChange = jest.fn();
    render(
      <Switch value={false} onValueChange={onValueChange} disabled={true} />,
    );

    const switchComponent = screen.getByTestId('switch');
    await act(async () => {
      fireEvent.press(switchComponent);

      expect(onValueChange).not.toHaveBeenCalled();
    });
  });
});
