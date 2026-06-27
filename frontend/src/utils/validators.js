export const validators = {
  required: (value) => !value?.toString().trim() ? 'This field is required' : null,

  email: (value) => {
    if (!value) return 'Email is required';
    return /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(value)
      ? null : 'Please enter a valid email address';
  },

  password: (value) => {
    if (!value) return 'Password is required';
    if (value.length < 8) return 'Password must be at least 8 characters';
    return null;
  },

  passwordMatch: (value, other) => {
    if (!value) return 'Please confirm your password';
    return value === other ? null : 'Passwords do not match';
  },

  username: (value) => {
    if (!value) return 'Username is required';
    if (value.length < 3) return 'Username must be at least 3 characters';
    if (value.length > 30) return 'Username cannot exceed 30 characters';
    if (!/^[a-zA-Z0-9_.-]+$/.test(value)) return 'Username can only contain letters, numbers, underscores, dots, and dashes';
    return null;
  },

  minLength: (min) => (value) => {
    if (!value) return `This field is required`;
    return value.length >= min ? null : `Must be at least ${min} characters`;
  },

  maxLength: (max) => (value) => {
    return value?.length > max ? `Cannot exceed ${max} characters` : null;
  },

  fileSize: (maxMB) => (file) => {
    if (!file) return null;
    return file.size > maxMB * 1024 * 1024 ? `File size must be less than ${maxMB}MB` : null;
  },

  fileType: (types) => (file) => {
    if (!file) return null;
    return types.includes(file.type) ? null : `Allowed types: ${types.join(', ')}`;
  },
};

export const validate = (rules, values) => {
  const errors = {};
  for (const [field, fieldRules] of Object.entries(rules)) {
    for (const rule of [].concat(fieldRules)) {
      const error = rule(values[field], values);
      if (error) { errors[field] = error; break; }
    }
  }
  return errors;
};
