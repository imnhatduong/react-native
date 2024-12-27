import { View, Text } from 'react-native';
import { render, fireEvent, screen } from 'test-utils';
import { Tabs } from '../index';

describe('Tabs Component', () => {
  const mockTabs = [
    { key: 'first', title: 'First Tab' },
    { key: 'second', title: 'Second Tab' },
  ];

  const mockScenes = {
    first: () => (
      <View>
        <Text>First Scene Content</Text>
      </View>
    ),
    second: () => (
      <View>
        <Text>Second Scene Content</Text>
      </View>
    ),
  };

  it('should render properly', () => {
    const { toJSON } = render(<Tabs tabs={mockTabs} scenes={mockScenes} />);

    expect(toJSON()).toMatchSnapshot();
  });

  it('renders correctly with default props', () => {
    render(<Tabs tabs={mockTabs} scenes={mockScenes} />);

    expect(screen.getByText('First Tab')).toBeTruthy();
    expect(screen.getByText('Second Tab')).toBeTruthy();
    expect(screen.getByText('First Scene Content')).toBeTruthy();
  });

  it('renders with correct default active tab', () => {
    render(<Tabs tabs={mockTabs} scenes={mockScenes} defaultIndex={1} />);

    expect(screen.getByText('Second Scene Content')).toBeTruthy();
  });

  it('changes tab when pressed', () => {
    render(<Tabs tabs={mockTabs} scenes={mockScenes} />);

    fireEvent.press(screen.getByText('Second Tab'));
    expect(screen.getByText('Second Scene Content')).toBeTruthy();
  });

  it('applies correct styles to active and inactive tabs', () => {
    render(<Tabs tabs={mockTabs} scenes={mockScenes} />);

    const firstTab = screen.getByText('First Tab');
    const secondTab = screen.getByText('Second Tab');

    expect(firstTab.props.style).toMatchObject({
      opacity: 1,
    });
    expect(secondTab.props.style).toMatchObject({
      opacity: 0.5,
    });
  });
});
