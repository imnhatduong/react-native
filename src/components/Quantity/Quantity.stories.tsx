import type { Meta, StoryObj } from '@storybook/react';

import { Quantity } from './index';

const meta = {
  title: 'components/Quantity',
  component: Quantity,
} satisfies Meta<typeof Quantity>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {},
};
