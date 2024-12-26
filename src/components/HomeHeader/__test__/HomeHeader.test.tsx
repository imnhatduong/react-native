import { render } from 'test-utils';
import { HomeHeader } from '../index';

describe('HomeHeader', () => {
  it('should render properly', () => {
    const { toJSON } = render(<HomeHeader />);
    expect(toJSON()).toMatchSnapshot();
  });
});
