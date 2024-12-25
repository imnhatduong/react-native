import { BackButton } from '../index';
import { render, screen, fireEvent } from 'test-utils';

describe('BackButton', () => {
  it('should render properly', () => {
    const { toJSON } = render(<BackButton />);
    expect(toJSON()).toMatchSnapshot();
  });

  it('should render properly with primary variant', () => {
    const { toJSON } = render(<BackButton variant="primary" />);
    expect(toJSON()).toMatchSnapshot();
  });

  it('should render correct content in the button', () => {
    render(<BackButton />);
    expect(screen.getByTestId('back-button')).toBeVisible();
  });

  it('should handle onPress event', () => {
    const onPressMock = jest.fn();
    render(<BackButton onPress={onPressMock} />);
    fireEvent.press(screen.getByTestId('back-button'));
    expect(onPressMock).toHaveBeenCalledTimes(1);
  });
});
