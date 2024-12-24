import type { Meta, StoryObj } from '@storybook/react';

import { Input } from './index';

const meta = {
  title: 'components/Input',
  component: Input,
} satisfies Meta<typeof Input>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {
    label: 'Search',
  },
};
