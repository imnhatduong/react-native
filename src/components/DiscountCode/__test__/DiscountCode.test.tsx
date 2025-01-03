import { fireEvent, render, screen, userEvent } from 'test-utils';
import { DiscountCode } from '../index';

describe('DiscountCode', () => {
  const mockOnSubmit = jest.fn();

  beforeEach(() => {
    mockOnSubmit.mockClear();
  });

  it('should render properly', () => {
    const { toJSON } = render(<DiscountCode onSubmit={mockOnSubmit} />);
    expect(toJSON()).toMatchSnapshot();
  });

  it('renders correctly with initial empty state', () => {
    render(<DiscountCode onSubmit={mockOnSubmit} />);

    const input = screen.getByTestId('discount-code-input');
    expect(input).toBeTruthy();
    expect(input.props.value).toBe('');
  });

  it('handles text input changes', () => {
    render(<DiscountCode onSubmit={mockOnSubmit} />);

    const input = screen.getByTestId('discount-code-input');
    fireEvent.changeText(input, 'DISCOUNT50');

    expect(input.props.value).toBe('DISCOUNT50');
  });

  it('submits discount code when arrow button is pressed', async () => {
    render(<DiscountCode onSubmit={mockOnSubmit} />);

    const input = screen.getByTestId('discount-code-input');
    const submitButton = screen.getByTestId('submit-button');

    fireEvent.changeText(input, 'DISCOUNT50');
    await userEvent.press(submitButton);

    expect(mockOnSubmit).toHaveBeenCalledWith('DISCOUNT50');
    expect(input.props.editable).toBe(false);
  });

  it('clears form and enables input when trash icon is pressed', async () => {
    render(<DiscountCode onSubmit={mockOnSubmit} />);

    const input = screen.getByTestId('discount-code-input');
    const submitButton = screen.getByTestId('submit-button');

    // Submit form
    fireEvent.changeText(input, 'DISCOUNT50');
    await userEvent.press(submitButton);

    // Clear form
    await userEvent.press(submitButton);

    expect(input.props.value).toBe('');
    expect(input.props.editable).toBe(true);
  });

  it('does not submit empty discount code', () => {
    render(<DiscountCode onSubmit={mockOnSubmit} />);

    const submitButton = screen.getByTestId('submit-button');
    fireEvent.press(submitButton);

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });
});
