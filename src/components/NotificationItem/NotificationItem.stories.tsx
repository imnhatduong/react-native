import type { Meta, StoryObj } from '@storybook/react';
import { NotificationItem } from './index';

const meta = {
  title: 'Components/NotificationItem',
  component: NotificationItem,
  argTypes: {
    title: {
      control: 'text',
      description: 'Title of the notification',
    },
    message: {
      control: 'text',
      description: 'Message content of the notification',
    },
    image: {
      control: 'text',
      description: 'URL of the notification image',
    },
    isRead: {
      control: 'boolean',
      description: 'Read status of notification',
    },
    variant: {
      control: 'select',
      options: ['default', 'primary', 'secondary'],
      description: 'Visual style variant',
    },
    showIndicator: {
      control: 'boolean',
      description: 'Show bottom indicator line',
    },
    onPress: {
      action: 'pressed',
      description: 'Press handler',
    },
  },
} satisfies Meta<typeof NotificationItem>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: 'New Order #123456789',
    message: 'Your order has been confirmed and will be shipping soon',
    image: 'https://picsum.photos/200',
    isRead: false,
    variant: 'default',
    showIndicator: false,
  },
};

export const Primary: Story = {
  args: {
    ...Default.args,
    variant: 'primary',
  },
};

export const Secondary: Story = {
  args: {
    ...Default.args,
    variant: 'secondary',
  },
};

export const Read: Story = {
  args: {
    ...Default.args,
    isRead: true,
  },
};

export const WithIndicator: Story = {
  args: {
    ...Default.args,
    showIndicator: true,
  },
};

export const NoImage: Story = {
  args: {
    ...Default.args,
    image: undefined,
  },
};
