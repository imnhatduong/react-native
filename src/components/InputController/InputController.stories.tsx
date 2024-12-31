import type { Meta, StoryObj } from '@storybook/react';

import { InputController } from './index';
import { useForm } from 'react-hook-form';

interface FormValues {
  testField?: string;
}

const InputControllerWrapper = () => {
  const { control, clearErrors } = useForm<FormValues>({
    defaultValues: {
      testField: '',
    },
  });

  return (
    <InputController
      name="testField"
      control={control}
      clearErrors={clearErrors}
      label="Test Input"
    />
  );
};

const meta = {
  title: 'components/InputController',
  component: InputControllerWrapper,
  decorators: [Story => <Story />],
} satisfies Meta<typeof InputControllerWrapper>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {},
};
