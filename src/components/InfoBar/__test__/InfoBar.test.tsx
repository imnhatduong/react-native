import { render, fireEvent, screen } from 'test-utils';
import { InfoBar } from '../index';

describe('InfoBar', () => {
  const defaultProps = {
    title: 'Shipping Address',
    description: `25 rue Robert Latouche, Nice, 06200, Côte D'azur, France`,
    onPress: jest.fn(),
  };

  it('renders info bar correctly', () => {
    render(<InfoBar {...defaultProps} />);

    expect(screen.getByText('Shipping Address')).toBeTruthy();
    expect(
      screen.getByText(
        `25 rue Robert Latouche, Nice, 06200, Côte D'azur, France`,
      ),
    ).toBeTruthy();
  });

  it('calls onPress when pressed', () => {
    render(<InfoBar {...defaultProps} />);

    fireEvent.press(screen.getByTestId('info-bar'));
    expect(defaultProps.onPress).toHaveBeenCalledTimes(1);
  });
});
