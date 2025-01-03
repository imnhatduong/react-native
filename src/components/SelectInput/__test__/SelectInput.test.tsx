import { useForm } from 'react-hook-form';
import { render, fireEvent, waitFor, screen } from 'test-utils';
import { SelectInput } from '../index';
import { searchAddress } from '@/services';

jest.mock('@/services', () => ({
  searchAddress: jest.fn(),
}));

const mockSearchResults = [
  { id: '1', country: 'USA', city: 'Boston', district: 'Downtown' },
  { id: '2', country: 'USA', city: 'New York', district: 'Manhattan' },
];

const TestComponent = ({
  type = 'city',
}: {
  type?: 'city' | 'country' | 'district';
}) => {
  const { control, clearErrors } = useForm();
  return (
    <SelectInput
      name="location"
      label="Location"
      control={control}
      placeholder="Enter location"
      clearErrors={clearErrors}
      type={type}
    />
  );
};

describe('SelectInput', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (searchAddress as jest.Mock).mockResolvedValue(mockSearchResults);
  });

  it('renders correctly', () => {
    render(<TestComponent />);
    expect(screen.getByPlaceholderText('Enter location')).toBeTruthy();
  });

  it('filters results based on city type', async () => {
    render(<TestComponent type="city" />);

    const input = screen.getByPlaceholderText('Enter location');
    fireEvent.changeText(input, 'Bos');

    await waitFor(() => {
      expect(searchAddress).toHaveBeenCalledWith('Bos');
    });

    const result = await screen.findByText('Boston');
    expect(result).toBeTruthy();
  });

  it('filters results based on country type', async () => {
    render(<TestComponent type="country" />);

    const input = screen.getByPlaceholderText('Enter location');
    fireEvent.changeText(input, 'USA');

    await waitFor(() => {
      expect(searchAddress).toHaveBeenCalledWith('USA');
    });

    const result = await screen.findAllByText('USA');
    expect(result).toBeTruthy();
  });

  it('filters results based on district type', async () => {
    render(<TestComponent type="district" />);

    const input = screen.getByPlaceholderText('Enter location');
    fireEvent.changeText(input, 'Down');

    await waitFor(() => {
      expect(searchAddress).toHaveBeenCalledWith('Down');
    });

    const result = await screen.findByText('Downtown');
    expect(result).toBeTruthy();
  });

  it('clears results when input is less than 3 characters', async () => {
    render(<TestComponent />);

    const input = screen.getByPlaceholderText('Enter location');
    fireEvent.changeText(input, 'Boston');

    await waitFor(() => {
      expect(searchAddress).toHaveBeenCalled();
    });

    fireEvent.changeText(input, 'Bo');

    await waitFor(() => {
      expect(screen.queryByText('Boston')).toBeNull();
    });
  });

  it('selects value when clicking on a result', async () => {
    render(<TestComponent type="city" />);

    const input = screen.getByPlaceholderText('Enter location');
    fireEvent.changeText(input, 'Bos');

    const result = await screen.findByText('Boston');
    fireEvent.press(result);

    expect(input.props.value).toBe('Boston');
  });
});
