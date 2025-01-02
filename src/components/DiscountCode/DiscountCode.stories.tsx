import type { Meta, StoryObj } from '@storybook/react';

import { DiscountCode } from './index';

const meta = {
  title: 'components/DiscountCode',
  component: DiscountCode,
} satisfies Meta<typeof DiscountCode>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {
    onChange: () => {},
  },
};
