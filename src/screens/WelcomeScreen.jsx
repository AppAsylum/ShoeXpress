import React, {useRef, useState} from 'react';
import {Animated, Image, StatusBar, StyleSheet, Text, useWindowDimensions, View} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Button from '../components/ui/Button';
import {Wordmark} from '../components/ui/Logo';
import {useStore} from '../store/store';
import {COLORS, FONTFAMILY, RADIUS, SPACING, TYPE} from '../Constants/theme';

const SLIDES = [
  {
    key: '1',
    image: require('../assets/images/welcome/welcome-1.jpg'),
    eyebrow: 'New season drops',
    title: 'Step into\nyour best pair',
    body: 'Iconic sneakers and boots from the brands you love, all in one place.',
  },
  {
    key: '2',
    image: require('../assets/images/welcome/welcome-2.jpg'),
    eyebrow: 'Made for every move',
    title: 'Run, skate,\nwalk the city',
    body: 'Browse by brand, find your size in seconds and save favourites for later.',
  },
  {
    key: '3',
    image: require('../assets/images/welcome/welcome-3.jpg'),
    eyebrow: 'Fast & simple',
    title: 'Checkout in\na few taps',
    body: 'Your cart, payment and order history, beautifully organised.',
  },
];

// The welcome photos are 2:3 portraits with the shoes near the bottom.
const PHOTO_ASPECT = 1620 / 1080;
const SHOE_BOTTOM = 0.93; // fraction of photo height where the shoes end
const PARALLAX = 0.05; // fraction of screen width the photo drifts per page

const WelcomeScreen = ({navigation}) => {
  const {width, height} = useWindowDimensions();
  const insets = useSafeAreaInsets();
  // Height of the tallest slide's text block, measured on layout.
  const [copyH, setCopyH] = useState(200);
  const copyBottom = insets.bottom + 150;
  // Show the whole photo width (no side crop) and slide it up so the shoes sit
  // just above the headline on every screen size. The photo is a little wider
  // than the screen so the parallax drift never shows an empty edge.
  const photoW = width * (1 + PARALLAX * 2);
  const photoH = photoW * PHOTO_ASPECT;
  const textTop = height - copyBottom - copyH;
  const photoTop = Math.min(0, textTop - SPACING.sm - photoH * SHOE_BOTTOM);
  const completeOnboarding = useStore(s => s.completeOnboarding);
  const listRef = useRef(null);
  // scrollX drives the photo parallax on the native thread; dotsX mirrors it on
  // the JS side because width (used by the pager dots) can't animate natively.
  const scrollX = useState(() => new Animated.Value(0))[0];
  const dotsX = useState(() => new Animated.Value(0))[0];
  const [index, setIndex] = useState(0);
  const isLast = index === SLIDES.length - 1;

  const finish = () => {
    completeOnboarding();
    navigation.replace('SignUp');
  };

  const next = () => {
    if (isLast) return finish();
    listRef.current?.scrollToIndex({index: index + 1, animated: true});
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />
      <Animated.FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={s => s.key}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event([{nativeEvent: {contentOffset: {x: scrollX}}}], {
          useNativeDriver: true,
          listener: e => dotsX.setValue(e.nativeEvent.contentOffset.x),
        })}
        onMomentumScrollEnd={e => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        getItemLayout={(_, i) => ({length: width, offset: width * i, index: i})}
        renderItem={({item, index: i}) => {
          // Slight parallax: the photo drifts slower than the page.
          const translateX = scrollX.interpolate({
            inputRange: [(i - 1) * width, i * width, (i + 1) * width],
            outputRange: [-width * PARALLAX, 0, width * PARALLAX],
            extrapolate: 'clamp',
          });
          return (
            <View style={{width, height, overflow: 'hidden'}}>
              <Animated.View
                style={{
                  position: 'absolute',
                  top: photoTop,
                  left: -width * PARALLAX,
                  width: photoW,
                  height: photoH,
                  transform: [{translateX}],
                }}>
                <Image source={item.image} style={StyleSheet.absoluteFill} resizeMode="cover" />
                {/* Fade the photo's bottom edge (below the shoes) into the background. */}
                <LinearGradient
                  colors={['rgba(11,11,13,0)', COLORS.bg]}
                  locations={[SHOE_BOTTOM - 0.02, 1]}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>
              {/* Darken behind the status bar and logo. */}
              <LinearGradient
                colors={['rgba(11,11,13,0.45)', 'rgba(11,11,13,0)']}
                style={[styles.topShade, {height: insets.top + 90}]}
              />
              <View
                style={[styles.copy, {bottom: copyBottom}]}
                onLayout={e => {
                  const h = Math.ceil(e.nativeEvent.layout.height);
                  setCopyH(prev => (h > prev || prev === 200 ? h : prev));
                }}>
                <View style={styles.eyebrow}>
                  <Text style={styles.eyebrowText}>{item.eyebrow}</Text>
                </View>
                <Text style={TYPE.display}>{item.title}</Text>
                <Text style={[TYPE.body, styles.body]}>{item.body}</Text>
              </View>
            </View>
          );
        }}
      />

      {/* Top bar */}
      <View style={[styles.topBar, {top: insets.top + SPACING.xs}]}>
        <Wordmark size={18} />
        {!isLast && <Button title="Skip" variant="ghost" onPress={finish} style={styles.skip} />}
      </View>

      {/* Bottom controls */}
      <View style={[styles.bottom, {paddingBottom: insets.bottom + SPACING.lg}]}>
        <View style={styles.dots}>
          {SLIDES.map((s, i) => {
            const w = dotsX.interpolate({
              inputRange: [(i - 1) * width, i * width, (i + 1) * width],
              outputRange: [8, 28, 8],
              extrapolate: 'clamp',
            });
            const opacity = dotsX.interpolate({
              inputRange: [(i - 1) * width, i * width, (i + 1) * width],
              outputRange: [0.35, 1, 0.35],
              extrapolate: 'clamp',
            });
            return <Animated.View key={s.key} style={[styles.dot, {width: w, opacity}]} />;
          })}
        </View>
        <Button
          title={isLast ? 'Get started' : 'Next'}
          icon="arrow-forward"
          onPress={next}
        />
      </View>
    </View>
  );
};

export default WelcomeScreen;

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: COLORS.bg},
  topBar: {
    position: 'absolute',
    left: SPACING.lg,
    right: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  skip: {paddingHorizontal: SPACING.sm},
  copy: {position: 'absolute', left: SPACING.lg, right: SPACING.lg},
  topShade: {position: 'absolute', top: 0, left: 0, right: 0},
  eyebrow: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.accentSoft,
    borderColor: 'rgba(212,255,58,0.35)',
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    marginBottom: SPACING.md,
  },
  eyebrowText: {fontFamily: FONTFAMILY.semibold, fontSize: 12, color: COLORS.accent, letterSpacing: 0.4},
  body: {marginTop: SPACING.sm, maxWidth: 320},
  bottom: {position: 'absolute', left: SPACING.lg, right: SPACING.lg, bottom: 0, gap: SPACING.lg},
  dots: {flexDirection: 'row', gap: 6},
  dot: {height: 8, borderRadius: 4, backgroundColor: COLORS.accent},
});
