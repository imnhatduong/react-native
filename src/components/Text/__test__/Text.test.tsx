import { Text } from '../index';
import { render, screen } from 'test-utils';

describe('Text', () => {
  it('should render properly', () => {
    const { toJSON } = render(<Text>Hello World!</Text>);
    expect(toJSON()).toMatchSnapshot();
  });

  it('should render correct content in the Text', () => {
    render(<Text>Hello World!</Text>);
    expect(screen.getByText('Hello World!')).toBeVisible();
  });

  it('should apply custom styles', () => {
    const customStyle = { color: 'red' };
    render(<Text style={customStyle}>Styled Text</Text>);
    const textElement = screen.getByText('Styled Text');
    expect(textElement).toHaveStyle(customStyle);
  });

  it('should apply color prop', () => {
    render(<Text color="red">Styled Text</Text>);
    const textElement = screen.getByText('Styled Text');
    expect(textElement).toHaveStyle({ color: 'red' });
  });
});
