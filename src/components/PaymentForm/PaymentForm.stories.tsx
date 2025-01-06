import type { Meta, StoryObj } from '@storybook/react';

import { PaymentForm } from './index';

const meta = {
  title: 'components/PaymentForm',
  component: PaymentForm,
} satisfies Meta<typeof PaymentForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {
    onLogin: () => null,
  },
};
