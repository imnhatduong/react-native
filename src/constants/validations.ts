export const VALIDATIONS = {
  email: {
    required: 'Email is required',
    pattern: {
      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
      message: 'Invalid email address',
    },
  },
  password: {
    required: 'Password is required',
    minLength: {
      value: 8,
      message: 'Password must be at least 8 characters',
    },
    pattern: {
      value:
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
      message:
        'Password must contain uppercase, lowercase, number and special character',
    },
  },
  confirmPassword: (password?: string) => ({
    required: 'Confirm password is required',
    validate: (value: string) => value === password || 'Passwords do not match',
  }),
  username: {
    required: 'Username is required',
    minLength: {
      value: 3,
      message: 'Username must be at least 3 characters',
    },
  },
  fullName: {
    required: 'Full name is required',
    minLength: {
      value: 2,
      message: 'Full name must be at least 2 characters',
    },
    pattern: {
      value: /^[a-zA-Z\s]*$/,
      message: 'Full name can only contain letters and spaces',
    },
  },

  address: {
    required: 'Address is required',
    minLength: {
      value: 5,
      message: 'Address must be at least 5 characters',
    },
  },

  zipCode: {
    required: 'ZIP code is required',
    pattern: {
      value: /^\d{5}(-\d{4})?$/,
      message: 'Enter a valid ZIP code',
    },
  },

  country: {
    required: 'Country is required',
    minLength: {
      value: 2,
      message: 'Country must be at least 2 characters',
    },
  },

  city: {
    required: 'City is required',
    minLength: {
      value: 2,
      message: 'City must be at least 2 characters',
    },
  },

  district: {
    required: 'District is required',
    minLength: {
      value: 2,
      message: 'District must be at least 2 characters',
    },
  },
} as const;
