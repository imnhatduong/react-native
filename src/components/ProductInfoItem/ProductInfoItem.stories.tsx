import type { Meta, StoryObj } from '@storybook/react';
import { ProductInfoItem } from './index';

const ProductInfoItemWrapper = () => {
  return (
    <ProductInfoItem
      title="Classic White T-Shirt"
      image="https://example.com/shirt.jpg"
      price={29.99}
      quantity={1}
      maxQuantity={10}
      showIndicator={true}
      onAddToCart={() => console.log('Add to cart')}
      onQuantityChange={qty => console.log('Quantity changed:', qty)}
      onPress={() => console.log('Item pressed')}
    />
  );
};

const meta = {
  title: 'components/ProductInfoItem',
  component: ProductInfoItemWrapper,
  decorators: [Story => <Story />],
} satisfies Meta<typeof ProductInfoItemWrapper>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {},
};
