import { memo } from 'react';
import { View } from 'react-native';
import { useForm } from 'react-hook-form';

// Constants
import { VALIDATIONS } from '@/constants';

// Components
import { Button, InputController, Text } from '..';

// Icons
import { EditIcon } from '@/assets/icons';

// Styles
import { personalInfoSettingsStyles } from './styles';
import { colors } from '@/themes';

interface PersonalInfoSettingsProps {
  name: string;
  email: string;
  onEdit: () => void;
}

interface PersonalInfoSettingsValues {
  name?: string;
  email?: string;
}

export const PersonalInfoSettings = memo(
  ({ name, email, onEdit }: PersonalInfoSettingsProps) => {
    const {
      control,
      clearErrors,
      formState: { isDirty },
    } = useForm<PersonalInfoSettingsValues>({
      defaultValues: {
        name,
        email,
      },
    });

    const buttonDisabled = !isDirty;

    return (
      <View style={personalInfoSettingsStyles.container}>
        <View style={personalInfoSettingsStyles.header}>
          <Text
            variant="label"
            size="md"
            style={personalInfoSettingsStyles.name}>
            Personal Information
          </Text>
          <Button
            disabled={buttonDisabled}
            testID="edit-button"
            variant="link"
            style={[
              personalInfoSettingsStyles.editButton,
              buttonDisabled && personalInfoSettingsStyles.disabledEditButton,
            ]}
            onPress={onEdit}>
            <EditIcon
              width={24}
              height={24}
              color={buttonDisabled ? colors.text.secondary : colors.primary}
            />
          </Button>
        </View>
        <View style={personalInfoSettingsStyles.form}>
          <InputController
            testID="name-input"
            name="name"
            control={control}
            label="Name"
            variant="blur"
            rules={VALIDATIONS.fullName}
            clearErrors={clearErrors}
          />
          <InputController
            testID="email-input"
            name="email"
            control={control}
            label="Email"
            variant="blur"
            rules={VALIDATIONS.email}
            clearErrors={clearErrors}
          />
        </View>
      </View>
    );
  },
);
