import type { Meta, StoryObj } from '@storybook/react';
import { OrderCard } from './index';
import { OrderStatus } from '@/interfaces';

const OrderCardWrapper = () => (
  <OrderCard
    title="Order #12345"
    createdDate="2024-01-15T10:30:00"
    quantity={2}
    totalAmount={299.99}
    status={OrderStatus.PROCESSING}
    onDetailOrder={() => console.log('Detail pressed')}
  />
);

const meta = {
  title: 'components/OrderCard',
  component: OrderCardWrapper,
  decorators: [Story => <Story />],
} satisfies Meta<typeof OrderCardWrapper>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {},
};
