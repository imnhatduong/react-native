import type { Meta, StoryObj } from '@storybook/react';

import { Checkbox } from './index';

const meta = {
  title: 'components/Checkbox',
  component: Checkbox,
} satisfies Meta<typeof Checkbox>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {},
};
