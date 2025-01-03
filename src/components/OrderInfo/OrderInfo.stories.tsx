import type { Meta, StoryObj } from '@storybook/react';
import { OrderInfo } from './index';

const OrderInfoWrapper = () => (
  <OrderInfo order={95} delivery={5} discount={20} />
);

const meta = {
  title: 'components/OrderInfo',
  component: OrderInfoWrapper,
  decorators: [Story => <Story />],
} satisfies Meta<typeof OrderInfoWrapper>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {},
};
