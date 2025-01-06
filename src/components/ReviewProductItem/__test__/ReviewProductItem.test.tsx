import { render, screen } from 'test-utils';
import { ReviewProductItem } from '../index';

describe('ReviewProductItem', () => {
  const defaultProps = {
    userName: 'Bruno Fernandes',
    createdDate: '2024-03-20',
    voting: 4,
    content: 'Nice furniture with good quality.',
    avatar: 'https://example.com/avatar.jpg',
  };

  it('renders review item correctly', () => {
    render(<ReviewProductItem {...defaultProps} />);

    expect(screen.getByText('Bruno Fernandes')).toBeTruthy();
    expect(screen.getByText('20/03/2024')).toBeTruthy();
    expect(screen.getByText('Nice furniture with good quality.')).toBeTruthy();
  });

  it('displays correct number of filled stars based on voting', () => {
    render(<ReviewProductItem {...defaultProps} />);

    const stars = screen.getAllByTestId('star-icon');
    const filledStars = stars.filter(star => star.props.color === '#F2C94C');

    expect(stars).toHaveLength(5);
    expect(filledStars).toHaveLength(4);
  });
});
