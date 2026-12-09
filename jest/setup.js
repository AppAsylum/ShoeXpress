// Native modules that have no JS implementation under Jest.
jest.mock('react-native-linear-gradient', () => {
  const {View} = require('react-native');
  return ({children, ...props}) => <View {...props}>{children}</View>;
});
jest.mock('@react-native-community/blur', () => {
  const {View} = require('react-native');
  return {BlurView: props => <View {...props} />};
});
jest.mock('react-native-haptic-feedback', () => ({trigger: jest.fn()}));
