import React, {useEffect, useRef, useState} from 'react';
import {Animated, Pressable, StatusBar, StyleSheet, Text, useWindowDimensions, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Ionicons} from '@react-native-vector-icons/ionicons';
import {useStore} from '../store/store';
import ShoeImage from '../components/ui/ShoeImage';
import Button, {IconButton} from '../components/ui/Button';
import PressableScale from '../components/ui/PressableScale';
import {Bump, FadeIn} from '../components/ui/Motion';
import {addShoeToCart, toggleFavourite, DEFAULT_SIZE} from '../utils/cartActions';
import {COLORS, FONTFAMILY, FONTSIZE, RADIUS, SPACING, TYPE} from '../Constants/theme';

const DetailsScreen = ({navigation, route}) => {
  const shoe = useStore(s => s.ShoeList[route.params.index]);
  const {width, height} = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [size, setSize] = useState(DEFAULT_SIZE);
  const [expanded, setExpanded] = useState(false);
  const scrollY = useState(() => new Animated.Value(0))[0];

  // Framed product photo: the square shot in a rounded card with margins,
  // below the floating buttons, instead of a full-bleed close-up.
  const photoTop = insets.top + 64;
  const photoSize = Math.min(width - SPACING.lg * 2, height * 0.36);
  const imageHeight = photoTop + photoSize;
  const price = shoe.prices.find(p => p.size === size) || shoe.prices[0];

  // Photo grows a little when pulling down and drifts up slower than the content.
  const imageTransform = [
    {translateY: scrollY.interpolate({inputRange: [-200, 0, imageHeight], outputRange: [-100, 0, imageHeight * 0.3], extrapolateRight: 'clamp'})},
    {scale: scrollY.interpolate({inputRange: [-200, 0], outputRange: [1.15, 1], extrapolateRight: 'clamp'})},
  ];

  // Add to cart: short loading spinner, then a tick, then go to the cart.
  const [adding, setAdding] = useState('idle'); // idle | loading | done
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const addToCart = () => {
    if (adding !== 'idle') return;
    setAdding('loading');
    timers.current.push(
      setTimeout(() => {
        addShoeToCart(shoe, size);
        setAdding('done');
      }, 450),
      setTimeout(() => navigation.popTo('Tab', {screen: 'Cart'}), 1100),
    );
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event([{nativeEvent: {contentOffset: {y: scrollY}}}], {useNativeDriver: true})}
        contentContainerStyle={{paddingBottom: 120 + insets.bottom}}>
        <Animated.View style={{height: imageHeight, transform: imageTransform}}>
          <View style={[styles.photoCard, {top: photoTop, width: photoSize, height: photoSize, marginLeft: (width - photoSize) / 2}]}>
            <ShoeImage source={shoe.imagelink_square} style={StyleSheet.absoluteFill} transition={200} />
          </View>
        </Animated.View>

        <View style={styles.sheet}>
          <FadeIn delay={80}>
            <Text style={styles.brand}>{shoe.name}</Text>
            <View style={styles.titleRow}>
              <Text style={[TYPE.title, {flex: 1}]}>{shoe.model}</Text>
            </View>
          </FadeIn>

          <FadeIn delay={160} style={styles.metaRow}>
            <View style={styles.metaPill}>
              <Ionicons name="star" size={14} color={COLORS.star} />
              <Text style={styles.metaStrong}>{shoe.average_rating}</Text>
              <Text style={styles.metaMuted}>({shoe.ratings_count})</Text>
            </View>
            <View style={styles.metaPill}>
              <Ionicons name="cube-outline" size={14} color={COLORS.accent} />
              <Text style={styles.metaMuted}>Free delivery</Text>
            </View>
            <View style={styles.metaPill}>
              <Ionicons name="refresh-outline" size={14} color={COLORS.accent} />
              <Text style={styles.metaMuted}>30-day returns</Text>
            </View>
          </FadeIn>

          <FadeIn delay={240}>
          <Text style={styles.section}>About</Text>
          <Pressable onPress={() => setExpanded(e => !e)} accessibilityRole="button">
            <Text style={TYPE.body} numberOfLines={expanded ? undefined : 3}>
              {shoe.description}
            </Text>
            <Text style={styles.more}>{expanded ? 'Show less' : 'Read more'}</Text>
          </Pressable>
          </FadeIn>

          <FadeIn delay={320}>
          <View style={styles.sizeHeader}>
            <Text style={styles.section}>Select size</Text>
            <Text style={styles.metaMuted}>US Men’s</Text>
          </View>
          <View style={styles.sizes}>
            {shoe.prices.map(p => {
              const active = p.size === size;
              return (
                <PressableScale
                  key={p.size}
                  onPress={() => setSize(p.size)}
                  scaleTo={0.92}
                  accessibilityState={{selected: active}}
                  accessibilityLabel={`Size ${p.size}`}
                  style={[styles.size, active && styles.sizeActive]}>
                  <Bump trigger={active} to={active ? 1.25 : 1}>
                    <Text style={[styles.sizeText, active && styles.sizeTextActive]}>{p.size}</Text>
                  </Bump>
                </PressableScale>
              );
            })}
          </View>
          </FadeIn>
        </View>
      </Animated.ScrollView>

      {/* Floating top buttons */}
      <View style={[styles.topBar, {top: insets.top + SPACING.xs}]}>
        <IconButton icon="chevron-back" onPress={() => navigation.goBack()} label="Go back" />
        <Bump trigger={shoe.favourite} to={1.3}>
        <IconButton
          icon={shoe.favourite ? 'heart' : 'heart-outline'}
          color={shoe.favourite ? COLORS.danger : COLORS.text}
          onPress={() => toggleFavourite(shoe)}
          label={shoe.favourite ? 'Remove from favorites' : 'Add to favorites'}
        />
        </Bump>
      </View>

      {/* Sticky purchase bar */}
      <FadeIn delay={200} from={60} style={[styles.bottomBar, {paddingBottom: insets.bottom + SPACING.sm}]}>
        <View>
          <Text style={styles.metaMuted}>Price</Text>
          <Text style={styles.price}>
            <Text style={{color: COLORS.accent}}>{price.currency}</Text>
            {price.price}
          </Text>
        </View>
        <Button
          title={adding === 'done' ? 'Added' : 'Add to cart'}
          icon={adding === 'done' ? 'checkmark-circle' : 'bag-add-outline'}
          onPress={addToCart}
          loading={adding === 'loading'}
          style={{flex: 1}}
        />
      </FadeIn>
    </View>
  );
};

export default DetailsScreen;

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: COLORS.bg},
  photoCard: {
    position: 'absolute',
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  sheet: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
  },
  brand: {fontFamily: FONTFAMILY.semibold, fontSize: FONTSIZE.sm, color: COLORS.accent, textTransform: 'uppercase', letterSpacing: 1},
  titleRow: {flexDirection: 'row', alignItems: 'flex-start', marginTop: 2},
  metaRow: {flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs, marginTop: SPACING.md},
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: SPACING.sm,
    height: 32,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  metaStrong: {fontFamily: FONTFAMILY.semibold, fontSize: FONTSIZE.sm, color: COLORS.text},
  metaMuted: {fontFamily: FONTFAMILY.regular, fontSize: FONTSIZE.sm, color: COLORS.textMuted},
  section: {...TYPE.subheading, marginTop: SPACING.xl, marginBottom: SPACING.xs},
  more: {fontFamily: FONTFAMILY.semibold, fontSize: FONTSIZE.sm, color: COLORS.accent, marginTop: SPACING.xxs},
  sizeHeader: {flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between'},
  sizes: {flexDirection: 'row', gap: SPACING.xs},
  size: {
    flex: 1,
    height: 52,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sizeActive: {backgroundColor: COLORS.accent, borderColor: COLORS.accent},
  sizeText: {fontFamily: FONTFAMILY.semibold, fontSize: FONTSIZE.md, color: COLORS.text},
  sizeTextActive: {color: COLORS.onAccent},
  topBar: {
    position: 'absolute',
    left: SPACING.lg,
    right: SPACING.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    backgroundColor: COLORS.bg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  price: {fontFamily: FONTFAMILY.bold, fontSize: FONTSIZE.xxl, color: COLORS.text},
});
