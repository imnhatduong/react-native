import { render, screen, fireEvent } from 'test-utils';
import { Input } from '../index';
import { ArrowDownIcon } from '@/assets/icons';

describe('Input', () => {
  it('should render properly', () => {
    const { toJSON } = render(<Input label="Username" />);
    expect(toJSON()).toMatchSnapshot();
  });

  it('should render correct label', () => {
    render(<Input label="Username" />);
    expect(screen.getByText('Username')).toBeVisible();
  });

  it('should handle text input changes', () => {
    const onChangeTextMock = jest.fn();
    render(<Input label="Username" onChangeText={onChangeTextMock} />);

    const input = screen.getByTestId('input');
    fireEvent.changeText(input, 'test@email.com');

    expect(onChangeTextMock).toHaveBeenCalledWith('test@email.com');
  });

  it('should display error message when provided', () => {
    render(<Input label="Username" errorMessage="This field is required" />);
    expect(screen.getByText('This field is required')).toBeVisible();
  });

  it('should render icon when provided', () => {
    const testId = 'input-icon-wrapper';
    render(<Input label="Username" icon={<ArrowDownIcon />} />);
    expect(screen.getByTestId(testId)).toBeTruthy();
  });
  it('should disable input when disabled prop is true', () => {
    render(<Input label="Username" disabled />);
    const input = screen.getByTestId('input');
    expect(input).toBeDisabled();
  });
});
