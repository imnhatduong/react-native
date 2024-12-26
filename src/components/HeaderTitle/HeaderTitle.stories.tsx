import type { Meta, StoryObj } from '@storybook/react';

import { HeaderTitle } from './index';

const meta = {
  title: 'components/HeaderTitle',
  component: HeaderTitle,
} satisfies Meta<typeof HeaderTitle>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {
    title: 'Search',
  },
};
