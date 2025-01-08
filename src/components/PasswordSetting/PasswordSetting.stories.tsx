import type { Meta, StoryObj } from '@storybook/react';
import { PasswordSetting } from './index';

const passwordData = {
  password: '***************',
  onEdit: () => console.log('Edit button pressed'),
};

const PasswordSettingWrapper = () => {
  return <PasswordSetting {...passwordData} />;
};

const meta = {
  title: 'components/PasswordSetting',
  component: PasswordSettingWrapper,
  decorators: [Story => <Story />],
} satisfies Meta<typeof PasswordSettingWrapper>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {},
};
