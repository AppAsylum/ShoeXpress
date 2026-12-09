module.exports = {
  root: true,
  extends: '@react-native',
  ignorePatterns: ['ios/', 'vendor/'],
  rules: {
    // The app uses small one-off inline styles ({flex: 1}) on purpose.
    'react-native/no-inline-styles': 'off',
  },
  overrides: [
    {
      files: ['__tests__/**', 'jest/**'],
      env: {jest: true},
    },
  ],
};
