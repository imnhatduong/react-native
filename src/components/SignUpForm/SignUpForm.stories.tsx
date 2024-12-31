import type { Meta, StoryObj } from '@storybook/react';

import { SignUpForm } from './index';

const meta = {
  title: 'components/SignUpForm',
  component: SignUpForm,
} satisfies Meta<typeof SignUpForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {
    onLogin: () => null,
  },
};
