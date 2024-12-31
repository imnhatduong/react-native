import type { Meta, StoryObj } from '@storybook/react';

import { LoginForm } from './index';

const meta = {
  title: 'components/LoginForm',
  component: LoginForm,
} satisfies Meta<typeof LoginForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {
    onRegister: () => null,
  },
};
