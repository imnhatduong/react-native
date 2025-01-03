import { useForm } from 'react-hook-form';
import { render, fireEvent, waitFor, screen } from 'test-utils';
import { AutocompleteAddress } from '../index';
import { searchAddress } from '@/services';
import { formatAddress } from '@/utils';

// Mock the services and utils
jest.mock('@/services', () => ({
  searchAddress: jest.fn(),
}));

jest.mock('@/utils', () => ({
  formatAddress: jest.fn(),
}));

const mockSearchResults = [
  { id: '1', street: 'Main St', city: 'Boston', state: 'MA' },
];

const TestComponent = () => {
  const { control, clearErrors } = useForm();
  return (
    <AutocompleteAddress
      name="address"
      control={control}
      clearErrors={clearErrors}
      placeholder="Enter address"
      label="Address"
    />
  );
};

describe('AutocompleteAddress', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (searchAddress as jest.Mock).mockResolvedValue(mockSearchResults);
    (formatAddress as jest.Mock).mockImplementation(
      addr => `${addr.street}, ${addr.city}, ${addr.state}`,
    );
  });

  it('renders correctly', () => {
    render(<TestComponent />);
    expect(screen.getByPlaceholderText('Enter address')).toBeTruthy();
  });

  it('shows results when typing more than 2 characters', async () => {
    render(<TestComponent />);

    const input = screen.getByPlaceholderText('Enter address');
    fireEvent.changeText(input, 'Mai');

    await waitFor(() => {
      expect(searchAddress).toHaveBeenCalledWith('Mai');
    });

    const result = await screen.findByText('Main St, Boston, MA');
    expect(result).toBeTruthy();
  });

  it('clears results when input is less than 3 characters', async () => {
    render(<TestComponent />);

    const input = screen.getByPlaceholderText('Enter address');

    // Type longer text first
    fireEvent.changeText(input, 'Main');
    await waitFor(() => {
      expect(searchAddress).toHaveBeenCalled();
    });

    // Then type shorter text
    fireEvent.changeText(input, 'Ma');

    await waitFor(() => {
      expect(screen.queryByText('Main St, Boston, MA')).toBeNull();
    });
  });
});
