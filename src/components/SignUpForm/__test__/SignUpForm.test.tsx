import { render, fireEvent, screen } from 'test-utils';
import { SignUpForm } from '../index';

describe('SignUpForm', () => {
  const mockOnLogin = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all form elements correctly', () => {
    render(<SignUpForm onLogin={mockOnLogin} />);

    expect(screen.getByText('Name')).toBeTruthy();
    expect(screen.getByText('Email')).toBeTruthy();
    expect(screen.getByText('Password')).toBeTruthy();
    expect(screen.getByText('Confirm Password')).toBeTruthy();
    expect(screen.getByText('SIGN UP')).toBeTruthy();
    expect(screen.getByText('Already have an account?')).toBeTruthy();
    expect(screen.getByText('SIGN IN')).toBeTruthy();
  });

  it('handles name input changes', () => {
    render(<SignUpForm onLogin={mockOnLogin} />);

    const nameInput = screen.getByTestId('name-input');
    fireEvent.changeText(nameInput, 'John Doe');
    expect(nameInput.props.value).toBe('John Doe');
  });

  it('handles email input changes', () => {
    render(<SignUpForm onLogin={mockOnLogin} />);

    const emailInput = screen.getByTestId('email-input');
    fireEvent.changeText(emailInput, 'test@example.com');
    expect(emailInput.props.value).toBe('test@example.com');
  });

  it('handles password input changes', () => {
    render(<SignUpForm onLogin={mockOnLogin} />);

    const passwordInput = screen.getByTestId('password-input');
    fireEvent.changeText(passwordInput, 'password123');
    expect(passwordInput.props.value).toBe('password123');
  });

  it('handles confirm password input changes', () => {
    render(<SignUpForm onLogin={mockOnLogin} />);

    const confirmPasswordInput = screen.getByTestId('confirm-password-input');
    fireEvent.changeText(confirmPasswordInput, 'password123');
    expect(confirmPasswordInput.props.value).toBe('password123');
  });

  it('toggles password visibility for both password fields', () => {
    render(<SignUpForm onLogin={mockOnLogin} />);

    const passwordInput = screen.getByTestId('password-input');
    const confirmPasswordInput = screen.getByTestId('confirm-password-input');

    expect(passwordInput.props.secureTextEntry).toBe(true);
    expect(confirmPasswordInput.props.secureTextEntry).toBe(true);

    const passwordEyeIcon = screen.getAllByTestId('input-icon')[0];
    fireEvent.press(passwordEyeIcon);

    expect(passwordInput.props.secureTextEntry).toBe(false);
    expect(confirmPasswordInput.props.secureTextEntry).toBe(true);
  });

  it('calls onLogin when sign in button is pressed', () => {
    render(<SignUpForm onLogin={mockOnLogin} />);

    const signInButton = screen.getByText('SIGN IN');
    fireEvent.press(signInButton);
    expect(mockOnLogin).toHaveBeenCalledTimes(1);
  });
});
