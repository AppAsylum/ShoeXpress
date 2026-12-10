import React, {useEffect, useRef, useState} from 'react';
import {Animated, Easing, LayoutAnimation, Platform, Text, UIManager} from 'react-native';
import {COLORS, RADIUS} from '../../Constants/theme';

// Small motion toolkit built on React Native's Animated API (no extra native deps).

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// Smoothly animate the next layout change (items added/removed/reordered).
export const animateLayout = () =>
  LayoutAnimation.configureNext({
    duration: 260,
    create: {type: 'easeInEaseOut', property: 'opacity'},
    update: {type: 'spring', springDamping: 0.85},
    delete: {type: 'easeInEaseOut', property: 'opacity'},
  });

// Stagger helper for lists: later items wait a little longer, capped so items
// far down a list don't wait forever.
export const stagger = (index, step = 55, max = 8) => Math.min(index, max) * step;

// Fades and slides its children in once, when it mounts.
export const FadeIn = ({children, delay = 0, from = 16, duration = 420, style, ...rest}) => {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, {
      toValue: 1,
      duration,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [v, delay, duration]);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: v,
          transform: [{translateY: v.interpolate({inputRange: [0, 1], outputRange: [from, 0]})}],
        },
      ]}
      {...rest}>
      {children}
    </Animated.View>
  );
};

// Springs its children (scale up and back) every time `trigger` changes.
export const Bump = ({trigger, children, style, to = 1.25, ...rest}) => {
  const s = useRef(new Animated.Value(1)).current;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    s.setValue(1);
    Animated.sequence([
      Animated.timing(s, {toValue: to, duration: 110, useNativeDriver: true}),
      Animated.spring(s, {toValue: 1, friction: 4, tension: 160, useNativeDriver: true}),
    ]).start();
  }, [trigger, s, to]);
  return (
    <Animated.View style={[style, {transform: [{scale: s}]}]} {...rest}>
      {children}
    </Animated.View>
  );
};

// Shakes sideways every time `trigger` changes to a truthy value (form errors).
export const Shake = ({trigger, children, style}) => {
  const x = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!trigger) return;
    Animated.sequence(
      [10, -10, 7, -7, 3, 0].map(toValue => Animated.timing(x, {toValue, duration: 50, useNativeDriver: true})),
    ).start();
  }, [trigger, x]);
  return <Animated.View style={[style, {transform: [{translateX: x}]}]}>{children}</Animated.View>;
};

// Shimmering placeholder block shown while content loads.
export const Skeleton = ({width = '100%', height = 16, radius = RADIUS.sm, style}) => {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, {toValue: 1, duration: 750, easing: Easing.inOut(Easing.quad), useNativeDriver: true}),
        Animated.timing(v, {toValue: 0, duration: 750, easing: Easing.inOut(Easing.quad), useNativeDriver: true}),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v]);
  return (
    <Animated.View
      style={[
        {width, height, borderRadius: radius, backgroundColor: COLORS.surfaceRaised},
        style,
        {opacity: v.interpolate({inputRange: [0, 1], outputRange: [0.45, 1]})},
      ]}
    />
  );
};

// Text that counts up/down to `value` (prices, totals).
export const CountUp = ({value, prefix = '', decimals = 2, duration = 500, style}) => {
  const target = Number(value) || 0;
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = from.current;
    if (start === target) return;
    const t0 = Date.now();
    let raf;
    const tick = () => {
      const p = Math.min(1, (Date.now() - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const next = start + (target - start) * eased;
      setShown(next);
      from.current = next;
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return (
    <Text style={style}>
      {prefix}
      {shown.toFixed(decimals)}
    </Text>
  );
};

// Gentle endless zoom for hero images ("Ken Burns").
export const SlowZoom = ({children, style, to = 1.08, duration = 6000}) => {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, {toValue: 1, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true}),
        Animated.timing(v, {toValue: 0, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true}),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v, duration]);
  return (
    <Animated.View style={[style, {transform: [{scale: v.interpolate({inputRange: [0, 1], outputRange: [1, to]})}]}]}>
      {children}
    </Animated.View>
  );
};

// Springs its children in from nothing when they mount (dots, ticks, badges).
export const PopIn = ({children, style, delay = 0}) => {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(v, {toValue: 1, delay, friction: 5, tension: 140, useNativeDriver: true}).start();
  }, [v, delay]);
  return <Animated.View style={[style, {transform: [{scale: v}]}]}>{children}</Animated.View>;
};
