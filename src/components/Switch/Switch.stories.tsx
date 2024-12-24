import type { Meta, StoryObj } from '@storybook/react';

import { Switch } from './index';

const meta = {
  title: 'components/Switch',
  component: Switch,
} satisfies Meta<typeof Switch>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {},
};
