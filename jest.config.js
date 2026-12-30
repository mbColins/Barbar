module.exports = {
  preset: '@react-native/jest-preset',
  // These packages ship ES modules, so Jest has to transform them.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-qrcode-svg|react-native-image-picker|@react-native-clipboard)/)',
  ],
};
