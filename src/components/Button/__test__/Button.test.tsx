import { Button } from '../index';
import { render, screen, fireEvent } from 'test-utils';

describe('Button', () => {
  it('should render properly', () => {
    const { toJSON } = render(<Button>Press me</Button>);
    expect(toJSON()).toMatchSnapshot();
  });

  it('should render correct content in the button', () => {
    render(<Button>Press me</Button>);
    expect(screen.getByText('Press me')).toBeVisible();
  });

  it('should handle onPress event', () => {
    const onPressMock = jest.fn();
    render(<Button onPress={onPressMock}>Press me</Button>);
    fireEvent.press(screen.getByText('Press me'));
    expect(onPressMock).toHaveBeenCalledTimes(1);
  });
});
