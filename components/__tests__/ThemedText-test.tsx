import { render } from '@testing-library/react-native';
import { ThemedText } from '../ThemedText';

describe('ThemedText', () => {
  it('should render correctly', () => {
    const { toJSON } = render(
      <ThemedText type="title">This screen does not exist.</ThemedText>,
    );
    expect(toJSON()).toMatchSnapshot();
  });
});
