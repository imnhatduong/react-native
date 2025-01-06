import type { Meta, StoryObj } from '@storybook/react';
import { ReviewProductItem } from './index';

const meta = {
  title: 'Components/ReviewProductItem',
  component: ReviewProductItem,
  argTypes: {
    userName: {
      control: 'text',
      description: 'Name of the reviewer',
    },
    createdDate: {
      control: 'text',
      description: 'Date of review',
    },
    voting: {
      control: { type: 'range', min: 0, max: 5, step: 1 },
      description: 'Star rating (0-5)',
    },
    content: {
      control: 'text',
      description: 'Review content',
    },
    avatar: {
      control: 'text',
      description: 'Reviewer avatar URL',
    },
  },
} satisfies Meta<typeof ReviewProductItem>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    userName: 'Bruno Fernandes',
    createdDate: '2024-03-20',
    voting: 4,
    content: 'Nice furniture with good quality.',
    avatar: 'https://picsum.photos/200',
  },
};

export const FiveStars: Story = {
  args: {
    ...Default.args,
    voting: 5,
  },
};

export const NoStars: Story = {
  args: {
    ...Default.args,
    voting: 0,
  },
};

export const LongReview: Story = {
  args: {
    ...Default.args,
    content:
      'This is a very long review that demonstrates how the component handles multiple lines of text. The quality is excellent and the design is perfect for my home.',
  },
};
