import { HeaderButton } from '../index';
import { render, screen, fireEvent } from 'test-utils';

describe('HeaderButton', () => {
  it('should render properly', () => {
    const { toJSON } = render(<HeaderButton />);
    expect(toJSON()).toMatchSnapshot();
  });

  it('should render properly with primary variant', () => {
    const { toJSON } = render(<HeaderButton variant="primary" />);
    expect(toJSON()).toMatchSnapshot();
  });

  it('should render correct content in the button', () => {
    render(<HeaderButton />);
    expect(screen.getByTestId('back-button')).toBeVisible();
  });

  it('should handle onPress event', () => {
    const onPressMock = jest.fn();
    render(<HeaderButton onPress={onPressMock} />);
    fireEvent.press(screen.getByTestId('back-button'));
    expect(onPressMock).toHaveBeenCalledTimes(1);
  });
});
