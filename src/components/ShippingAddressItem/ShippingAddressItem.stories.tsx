import type { Meta, StoryObj } from '@storybook/react';
import { ShippingAddressItem } from './index';

const ShippingAddressItemWrapper = () => (
  <ShippingAddressItem
    name="Bruno Fernandes"
    address="25 rue Robert Latouche, Nice, 06200, Côte D’azur, France"
    onEdit={() => null}
  />
);

const meta = {
  title: 'components/OrderInfo',
  component: ShippingAddressItemWrapper,
  decorators: [Story => <Story />],
} satisfies Meta<typeof ShippingAddressItemWrapper>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {},
};
