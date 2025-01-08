import { render, fireEvent, screen } from 'test-utils';
import { HelpCenterSetting } from '../index';

describe('HelpCenterSetting', () => {
  const mockOnHelp = jest.fn();

  beforeEach(() => {
    mockOnHelp.mockClear();
  });

  it('renders help center title correctly', () => {
    render(<HelpCenterSetting onHelp={mockOnHelp} />);
    expect(screen.getByText('Help Center')).toBeTruthy();
  });

  it('displays FAQ option', () => {
    render(<HelpCenterSetting onHelp={mockOnHelp} />);
    expect(screen.getByText('FAQ')).toBeTruthy();
  });

  it('calls onHelp when FAQ is pressed', () => {
    render(<HelpCenterSetting onHelp={mockOnHelp} />);

    fireEvent.press(screen.getByText('FAQ'));
    expect(mockOnHelp).toHaveBeenCalledTimes(1);
  });
});
