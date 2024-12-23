import type { Meta, StoryObj } from '@storybook/react';

import { Text } from './index';

const meta = {
  title: 'components/Text',
  component: Text,
} satisfies Meta<typeof Text>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {
    children: 'Hello World',
  },
};
