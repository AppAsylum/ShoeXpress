import HapticFeedback from 'react-native-haptic-feedback';

// Small promise-based wrapper so call sites read the same as before.
const options = {enableVibrateFallback: false, ignoreAndroidSystemSettings: false};

export const NotificationFeedbackType = {Success: 'notificationSuccess', Warning: 'notificationWarning', Error: 'notificationError'};

const trigger = type =>
  new Promise(resolve => {
    HapticFeedback.trigger(type, options);
    resolve();
  });

export const selectionAsync = () => trigger('selection');
export const notificationAsync = (type = NotificationFeedbackType.Success) => trigger(type);
