import type { Meta, StoryObj } from '@storybook/react';
import { View } from 'react-native';
import { PRODUCTS_MOCK } from '@/mocks';
import { ProductCard } from './index';
import { productCardStyles } from './styles';

const ProductCardWrapper = () => {
  const { title, price, image } = PRODUCTS_MOCK[0];

  return (
    <View style={productCardStyles.storiesContainer}>
      <ProductCard
        title={title}
        price={price}
        image={image}
        onPress={() => null}
      />
    </View>
  );
};

const meta = {
  title: 'components/ProductCard',
  component: ProductCardWrapper,
  decorators: [Story => <Story />],
} satisfies Meta<typeof ProductCardWrapper>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {},
};
