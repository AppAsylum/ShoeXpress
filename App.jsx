import React, {useEffect, useState} from 'react';
import {DevSettings, StatusBar, StyleSheet, Text, View} from 'react-native';
import {NavigationContainer, DarkTheme, createNavigationContainerRef} from '@react-navigation/native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {Ionicons} from '@react-native-vector-icons/ionicons';
import Toast from 'react-native-toast-message';
import AppNavigator from './src/navigations/AppNavigator';
import LaunchScreen from './src/screens/LaunchScreen';
import {useStore} from './src/store/store';
import {COLORS, FONTFAMILY, RADIUS, SPACING} from './src/Constants/theme';

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: COLORS.accent,
    background: COLORS.bg,
    card: COLORS.bg,
    text: COLORS.text,
    border: COLORS.border,
  },
};

const ToastCard = ({text1, text2, icon = 'checkmark'}) => (
  <View style={styles.toast}>
    <View style={styles.toastIcon}>
      <Ionicons name={icon} size={16} color={COLORS.onAccent} />
    </View>
    <View style={{flex: 1}}>
      <Text style={styles.toastTitle}>{text1}</Text>
      {text2 ? <Text style={styles.toastBody} numberOfLines={1}>{text2}</Text> : null}
    </View>
  </View>
);

const toastConfig = {
  cart: props => <ToastCard {...props} icon="bag-check" />,
  success: props => <ToastCard {...props} />,
};

const navigationRef = createNavigationContainerRef();

// Development builds only: shake the phone → "Show welcome screen" replays the
// onboarding carousel without reinstalling the app.
if (__DEV__ && process.env.NODE_ENV !== 'test') {
  DevSettings.addMenuItem('Show welcome screen', () => {
    useStore.setState({hasOnboarded: false});
    if (navigationRef.isReady()) {
      navigationRef.reset({index: 0, routes: [{name: 'Welcome'}]});
    }
  });
}

const useHydrated = () => {
  const [hydrated, setHydrated] = useState(useStore.persist.hasHydrated());
  useEffect(() => {
    const unsub = useStore.persist.onFinishHydration(() => setHydrated(true));
    setHydrated(useStore.persist.hasHydrated());
    return unsub;
  }, []);
  return hydrated;
};

const App = () => {
  const hydrated = useHydrated();
  const hasOnboarded = useStore(s => s.hasOnboarded);
  const [launchDone, setLaunchDone] = useState(false);
  // Fonts are bundled natively; wait only for saved data. The root view is
  // already the app background colour, so there is no flash while waiting.
  if (!hydrated) return null;

  return (
    <SafeAreaProvider>
      <View style={styles.root}>
        <StatusBar barStyle="light-content" />
        <NavigationContainer ref={navigationRef} theme={navTheme}>
          <AppNavigator initialRouteName={hasOnboarded ? 'Login' : 'Welcome'} />
        </NavigationContainer>
        <Toast config={toastConfig} topOffset={56} />
        {!launchDone && <LaunchScreen onDone={() => setLaunchDone(true)} />}
      </View>
    </SafeAreaProvider>
  );
};

export default App;

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: COLORS.bg},
  toast: {
    width: '90%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.sm,
    paddingRight: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surfaceRaised,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 16,
    shadowOffset: {width: 0, height: 8},
    elevation: 10,
  },
  toastIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toastTitle: {fontFamily: FONTFAMILY.semibold, fontSize: 14, color: COLORS.text},
  toastBody: {fontFamily: FONTFAMILY.regular, fontSize: 12, color: COLORS.textMuted},
});
