import { render, screen } from 'test-utils';
import { ProductReviewCard } from '../index';

describe('ProductReviewCard', () => {
  const defaultProps = {
    title: 'Minimal Stand',
    image: 'https://example.com/image.jpg',
    rating: 4.5,
    totalReviews: 50,
  };

  it('renders product review card correctly', () => {
    render(<ProductReviewCard {...defaultProps} />);

    expect(screen.getByText('Minimal Stand')).toBeTruthy();
    expect(screen.getByText('4.5')).toBeTruthy();
    expect(screen.getByText('50 reviews')).toBeTruthy();
    expect(screen.getByTestId('notification-image')).toBeTruthy();
  });

  it('displays correct rating and reviews count', () => {
    render(<ProductReviewCard {...defaultProps} />);

    expect(screen.getByText('4.5')).toBeTruthy();
    expect(screen.getByText('50 reviews')).toBeTruthy();
  });
});
