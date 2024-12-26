import type { Meta, StoryObj } from '@storybook/react';

import { HeaderButton } from './index';

const meta = {
  title: 'components/HeaderButton',
  component: HeaderButton,
} satisfies Meta<typeof HeaderButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {},
};
