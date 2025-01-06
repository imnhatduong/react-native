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

  cardHolderName: {
    required: 'Cardholder name is required',
    pattern: {
      value: /^[a-zA-Z\s]*$/,
      message: 'Name can only contain letters and spaces',
    },
    minLength: {
      value: 2,
      message: 'Name must be at least 2 characters',
    },
  },

  cardNumber: {
    required: 'Card number is required',
    pattern: {
      value: /^[0-9]{16}$/,
      message: 'Card number must be 16 digits',
    },
  },

  cvv: {
    required: 'CVV is required',
    pattern: {
      value: /^[0-9]{3,4}$/,
      message: 'CVV must be 3 or 4 digits',
    },
  },

  expirationDate: {
    required: 'Expiration date is required',
    pattern: {
      value: /^(0[1-9]|1[0-2])\/([0-9]{2})$/,
      message: 'Use format MM/YY',
    },
    validate: (value: string) => {
      const [month, year] = value.split('/');
      const expiry = new Date(
        2000 + parseInt(year, 10),
        parseInt(month, 10) - 1,
      );
      return expiry > new Date() || 'Card has expired';
    },
  },
} as const;
