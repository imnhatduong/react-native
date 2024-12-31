import { render, fireEvent, screen } from 'test-utils';
import { useForm } from 'react-hook-form';
import { InputController } from '../index';

const TestForm = () => {
  const { control, clearErrors } = useForm<{
    testField?: string;
  }>({
    defaultValues: {
      testField: '',
    },
  });

  return (
    <InputController
      name="testField"
      control={control}
      clearErrors={clearErrors}
      label="Test Input"
    />
  );
};

describe('InputController', () => {
  it('renders correctly with label', () => {
    render(<TestForm />);
    expect(screen.getByText('Test Input')).toBeTruthy();
  });

  it('handles text input changes', () => {
    render(<TestForm />);
    const input = screen.getByTestId('input');

    fireEvent.changeText(input, 'test value');
    expect(input.props.value).toBe('test value');
  });
});
