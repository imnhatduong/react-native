import { render, fireEvent, act, screen } from 'test-utils';
import { Checkbox } from '../index';

describe('Checkbox', () => {
  it('should render properly', () => {
    const { toJSON } = render(<Checkbox />);
    expect(toJSON()).toMatchSnapshot();
  });

  it('renders correctly with default props', () => {
    render(<Checkbox />);
    const checkbox = screen.getByTestId('checkbox');
    expect(checkbox).toBeTruthy();
  });

  it('toggles value when pressed', async () => {
    const onValueChange = jest.fn();
    render(<Checkbox value={false} onValueChange={onValueChange} />);

    const checkbox = screen.getByTestId('checkbox');
    await act(async () => {
      fireEvent.press(checkbox);
    });

    expect(onValueChange).toHaveBeenCalledWith(true);
  });

  it('does not toggle when disabled', async () => {
    const onValueChange = jest.fn();
    render(
      <Checkbox value={false} onValueChange={onValueChange} disabled={true} />,
    );

    const checkbox = screen.getByTestId('checkbox');
    await act(async () => {
      fireEvent.press(checkbox);
    });

    expect(onValueChange).not.toHaveBeenCalled();
  });
});
