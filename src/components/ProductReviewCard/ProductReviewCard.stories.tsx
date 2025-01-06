import type { Meta, StoryObj } from '@storybook/react';
import { ProductReviewCard } from './index';

const meta = {
  title: 'Components/ProductReviewCard',
  component: ProductReviewCard,
  argTypes: {
    title: {
      control: 'text',
      description: 'Product title',
    },
    image: {
      control: 'text',
      description: 'Product image URL',
    },
    rating: {
      control: 'number',
      description: 'Product rating',
    },
    totalReviews: {
      control: 'number',
      description: 'Total number of reviews',
    },
  },
} satisfies Meta<typeof ProductReviewCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: 'Minimal Stand',
    image: 'https://picsum.photos/200',
    rating: 4.5,
    totalReviews: 50,
  },
};

export const HighRating: Story = {
  args: {
    ...Default.args,
    rating: 5.0,
    totalReviews: 100,
  },
};

export const LowRating: Story = {
  args: {
    ...Default.args,
    rating: 2.5,
    totalReviews: 10,
  },
};
