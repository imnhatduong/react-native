import type { Meta, StoryObj } from '@storybook/react';
import { PersonalInfoSettings } from './index';

const PersonalInfoSettingsWrapper = () => {
  return (
    <PersonalInfoSettings
      name="John Doe"
      email="john@example.com"
      onEdit={() => null}
    />
  );
};

const meta = {
  title: 'components/PersonalInfoSettings',
  component: PersonalInfoSettingsWrapper,
  decorators: [Story => <Story />],
} satisfies Meta<typeof PersonalInfoSettingsWrapper>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {},
};
