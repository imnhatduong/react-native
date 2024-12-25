import type { Meta, StoryObj } from '@storybook/react';

import { BackButton } from './index';

const meta = {
  title: 'components/BackButton',
  component: BackButton,
} satisfies Meta<typeof BackButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {},
};
