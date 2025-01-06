import type { Meta, StoryObj } from '@storybook/react';
import { InfoBar } from './index';

const meta = {
  title: 'Components/InfoBar',
  component: InfoBar,
  argTypes: {
    title: {
      control: 'text',
      description: 'Title of the info bar',
    },
    description: {
      control: 'text',
      description: 'Description text',
    },
    onPress: {
      action: 'pressed',
      description: 'Press handler',
    },
  },
} satisfies Meta<typeof InfoBar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: 'Shipping Address',
    description: `25 rue Robert Latouche, Nice, 06200, Côte D'azur, France`,
  },
};

export const LongDescription: Story = {
  args: {
    title: 'Payment Method',
    description: 'Visa card ending in 4242, expires 12/24',
  },
};
