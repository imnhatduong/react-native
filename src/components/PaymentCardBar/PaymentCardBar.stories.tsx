import type { Meta, StoryObj } from '@storybook/react';
import { PaymentCardBar } from './index';

const meta = {
  title: 'Components/PaymentCardBar',
  component: PaymentCardBar,
  argTypes: {
    cardNumber: {
      control: 'text',
      description: 'Card number to display',
    },
    disabled: {
      control: 'boolean',
      description: 'Disabled state',
    },
    onEdit: {
      action: 'edited',
      description: 'Edit handler',
    },
  },
} satisfies Meta<typeof PaymentCardBar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    cardNumber: '4242 4242 4242 4242',
    disabled: false,
  },
};

export const Disabled: Story = {
  args: {
    ...Default.args,
    disabled: true,
  },
};
