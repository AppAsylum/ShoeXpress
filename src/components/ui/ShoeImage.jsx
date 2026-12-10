import React, {useRef} from 'react';
import {Animated, StyleSheet} from 'react-native';
import {COLORS} from '../../Constants/theme';

const RESIZE = {cover: 'cover', contain: 'contain', fill: 'stretch', none: 'center'};

// Product photo that fades in over a neutral placeholder instead of popping in.
const ShoeImage = ({source, style, transition = 250, contentFit = 'cover', ...rest}) => {
  const opacity = useRef(new Animated.Value(transition ? 0 : 1)).current;
  return (
    <Animated.View style={[styles.base, style]}>
      <Animated.Image
        source={source}
        style={[StyleSheet.absoluteFill, {opacity, width: '100%', height: '100%'}]}
        resizeMode={RESIZE[contentFit] || 'cover'}
        onLoad={() => Animated.timing(opacity, {toValue: 1, duration: transition, useNativeDriver: true}).start()}
        {...rest}
      />
    </Animated.View>
  );
};

export default ShoeImage;

const styles = StyleSheet.create({
  base: {backgroundColor: COLORS.surfaceRaised, overflow: 'hidden'},
});
