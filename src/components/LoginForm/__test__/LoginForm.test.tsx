import { render, fireEvent, screen } from 'test-utils';
import { LoginForm } from '../index';

describe('LoginForm', () => {
  const mockOnRegister = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all form elements correctly', () => {
    render(<LoginForm onRegister={mockOnRegister} />);

    expect(screen.getByText('Email')).toBeTruthy();
    expect(screen.getByText('Password')).toBeTruthy();
    expect(screen.getByText('Forgot Password')).toBeTruthy();
    expect(screen.getByText('Login')).toBeTruthy();
    expect(screen.getByText('SIGN UP')).toBeTruthy();
  });

  it('handles email input changes', () => {
    render(<LoginForm onRegister={mockOnRegister} />);

    const emailInput = screen.getByTestId('email-input');
    fireEvent.changeText(emailInput, 'test@example.com');
    expect(emailInput.props.value).toBe('test@example.com');
  });

  it('handles password input changes', () => {
    render(<LoginForm onRegister={mockOnRegister} />);

    const passwordInput = screen.getByTestId('password-input');
    fireEvent.changeText(passwordInput, 'password123');
    expect(passwordInput.props.value).toBe('password123');
  });

  it('calls onRegister when signup button is pressed', () => {
    render(<LoginForm onRegister={mockOnRegister} />);

    const signUpButton = screen.getByText('SIGN UP');
    fireEvent.press(signUpButton);
    expect(mockOnRegister).toHaveBeenCalledTimes(1);
  });

  it('toggles password visibility for both password fields', () => {
    render(<LoginForm onRegister={mockOnRegister} />);

    const passwordInput = screen.getByTestId('password-input');

    expect(passwordInput.props.secureTextEntry).toBe(true);

    const passwordEyeIcon = screen.getByTestId('input-icon');
    fireEvent.press(passwordEyeIcon);

    expect(passwordInput.props.secureTextEntry).toBe(false);
  });
});
