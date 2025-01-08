import type { Meta, StoryObj } from '@storybook/react';
import { NotificationsSettings } from './index';

const notificationItems = [
  {
    key: 'sales',
    label: 'Sales',
    enabled: true,
    disabled: false,
    onChange: () => console.log('Sales setting changed'),
  },
  {
    key: 'newArrivals',
    label: 'New arrivals',
    enabled: false,
    disabled: false,
    onChange: () => console.log('New arrivals setting changed'),
  },
  {
    key: 'deliveryStatus',
    label: 'Delivery status changes',
    enabled: false,
    disabled: true,
    onChange: () => console.log('Delivery status setting changed'),
  },
];

const NotificationsSettingsWrapper = () => {
  return <NotificationsSettings notifications={notificationItems} />;
};

const meta = {
  title: 'components/NotificationsSettings',
  component: NotificationsSettingsWrapper,
  decorators: [Story => <Story />],
} satisfies Meta<typeof NotificationsSettingsWrapper>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {},
};
