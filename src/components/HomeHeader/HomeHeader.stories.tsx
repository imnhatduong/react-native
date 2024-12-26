import type { Meta, StoryObj } from '@storybook/react';

import { HomeHeader } from './index';

const meta = {
  title: 'components/HomeHeader',
  component: HomeHeader,
} satisfies Meta<typeof HomeHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {},
};
