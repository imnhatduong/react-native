import type { Meta, StoryObj } from '@storybook/react';
import { HelpCenterSetting } from './index';

const HelpCenterSettingWrapper = () => (
  <HelpCenterSetting onHelp={() => console.log('Help pressed')} />
);

const meta = {
  title: 'components/HelpCenterSetting',
  component: HelpCenterSettingWrapper,
  decorators: [Story => <Story />],
} satisfies Meta<typeof HelpCenterSettingWrapper>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {},
};
