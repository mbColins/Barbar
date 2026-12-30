module.exports = {
  preset: '@react-native/jest-preset',
  // React Navigation ships ES modules, so Jest has to transform it.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation)/)',
  ],
};
