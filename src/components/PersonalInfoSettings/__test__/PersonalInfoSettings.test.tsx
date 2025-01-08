import { render, fireEvent, screen } from 'test-utils';
import { PersonalInfoSettings } from '../index';

describe('PersonalInfoSettings', () => {
  const defaultProps = {
    name: 'John Doe',
    email: 'john@example.com',
    onEdit: jest.fn(),
  };

  it('renders correctly with initial values', () => {
    render(<PersonalInfoSettings {...defaultProps} />);

    expect(screen.getByText('Personal Information')).toBeTruthy();
    expect(screen.getByText('Name')).toBeTruthy();
    expect(screen.getByText('Email')).toBeTruthy();
    expect(screen.getByTestId('edit-button')).toBeTruthy();
  });

  it('enables edit button when input values change', () => {
    render(<PersonalInfoSettings {...defaultProps} />);

    const nameInput = screen.getByTestId('name-input');
    fireEvent.changeText(nameInput, 'Jane Doe');

    const editButton = screen.getByTestId('edit-button');
    expect(editButton.props.disabled).toBeFalsy();
  });

  it('calls onEdit when edit button is pressed', () => {
    render(<PersonalInfoSettings {...defaultProps} />);

    const nameInput = screen.getByTestId('name-input');
    fireEvent.changeText(nameInput, 'Jane Doe');

    const editButton = screen.getByTestId('edit-button');
    fireEvent.press(editButton);

    expect(defaultProps.onEdit).toHaveBeenCalled();
  });
});
