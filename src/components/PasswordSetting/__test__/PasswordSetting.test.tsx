import { render, fireEvent, screen } from 'test-utils';
import { PasswordSetting } from '../index';

describe('PasswordSetting', () => {
  const mockOnEdit = jest.fn();
  const defaultProps = {
    password: '***************',
    onEdit: mockOnEdit,
  };

  beforeEach(() => {
    mockOnEdit.mockClear();
  });

  it('renders all required elements', () => {
    render(<PasswordSetting {...defaultProps} />);

    expect(screen.getAllByText('Password')).toBeTruthy();
    expect(screen.getByDisplayValue('***************')).toBeTruthy();
    expect(screen.getByTestId('edit-icon')).toBeTruthy();
  });

  it('displays initial password value correctly', () => {
    render(<PasswordSetting {...defaultProps} />);
    expect(screen.getByDisplayValue('***************')).toBeTruthy();
  });

  it('triggers onEdit when edit button is pressed', () => {
    render(<PasswordSetting {...defaultProps} />);
    const editButton = screen.getByTestId('edit-button');
    fireEvent.press(editButton);
    expect(mockOnEdit).toHaveBeenCalledTimes(1);
  });
});
