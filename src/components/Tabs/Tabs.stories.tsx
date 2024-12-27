import type { Meta, StoryObj } from '@storybook/react';

import { ORDER_STATUS_TABS } from '@/constants';
import { Tabs } from './index';

const meta = {
  title: 'components/Tabs',
  component: Tabs,
} satisfies Meta<typeof Tabs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {
    tabs: ORDER_STATUS_TABS,
    scenes: {},
  },
};
