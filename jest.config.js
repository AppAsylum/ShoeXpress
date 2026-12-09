module.exports = {
  preset: '@react-native/jest-preset',
  // The app is written in .jsx, which the preset's transform does not cover.
  transform: {
    '^.+\\.(js|jsx|ts|tsx)$': 'babel-jest',
    '^.+\\.(bmp|gif|jpg|jpeg|mp4|png|psd|svg|webp|ttf)$': require.resolve('@react-native/jest-preset/jest/assetFileTransformer.js'),
  },
  setupFiles: ['./jest/setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-native-vector-icons)/|react-native-.*|@react-navigation/.*|immer|zustand)',
  ],
};
