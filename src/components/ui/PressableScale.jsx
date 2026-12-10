import React, {useState} from 'react';
import {Animated, Pressable} from 'react-native';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Pressable that gently shrinks while held. Drop-in for TouchableOpacity.
// `style` goes on the Pressable itself so layout props (flex, width, margins)
// size the touch target, not an inner wrapper.
const PressableScale = ({children, style, scaleTo = 0.96, disabled, ...rest}) => {
  const scale = useState(() => new Animated.Value(1))[0];
  const to = v => Animated.spring(scale, {toValue: v, useNativeDriver: true, speed: 40, bounciness: 6}).start();

  return (
    <AnimatedPressable
      disabled={disabled}
      onPressIn={() => to(scaleTo)}
      onPressOut={() => to(1)}
      {...rest}
      style={[style, {transform: [{scale}]}, disabled && {opacity: 0.5}]}>
      {children}
    </AnimatedPressable>
  );
};

export default PressableScale;
