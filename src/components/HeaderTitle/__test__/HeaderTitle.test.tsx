import { render, screen } from 'test-utils';
import { HeaderTitle } from '../index';

describe('HeaderTitle', () => {
  const defaultProps = {
    title: 'Test Title',
  };

  it('should render properly', () => {
    const { toJSON } = render(<HeaderTitle {...defaultProps} />);
    expect(toJSON()).toMatchSnapshot();
  });

  it('renders title correctly', () => {
    render(<HeaderTitle {...defaultProps} />);
    expect(screen.getByText('Test Title')).toBeTruthy();
  });

  it('renders subtitle when provided', () => {
    const props = {
      ...defaultProps,
      subTitle: 'Test Subtitle',
    };
    render(<HeaderTitle {...props} />);
    expect(screen.getByText('Test Subtitle')).toBeTruthy();
  });

  it('applies multiLine variant styles when specified', () => {
    render(<HeaderTitle {...defaultProps} variant="multiLine" />);
    const titleElement = screen.getByText('Test Title');
    expect(titleElement.props.style).toMatchObject(
      expect.arrayContaining([
        expect.objectContaining({
          fontSize: expect.any(Number),
        }),
      ]),
    );
  });

  it('does not render subtitle when not provided', () => {
    render(<HeaderTitle {...defaultProps} />);
    expect(screen.queryByText('Test Subtitle')).toBeNull();
  });
});
