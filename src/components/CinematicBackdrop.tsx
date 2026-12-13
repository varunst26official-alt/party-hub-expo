import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Dimensions, StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

interface CinematicBackdropProps {
  mood: 'crimson' | 'emerald' | 'gold';
  intensity?: 'full' | 'ambient';
}

const MOOD_COLORS = {
  crimson: { inner: '#EF4444', mid: '#991B1B', outer: '#1A0408', innerOp: '0.78', midOp: '0.68' },
  emerald: { inner: '#10B981', mid: '#047857', outer: '#021F1A', innerOp: '0.74', midOp: '0.64' },
  gold: { inner: '#F59E0B', mid: '#B45309', outer: '#0B0F24', innerOp: '0.72', midOp: '0.55' },
} as const;

export const CinematicBackdrop: React.FC<CinematicBackdropProps> = ({
  mood,
  intensity = 'full',
}) => {
  const { width, height } = Dimensions.get('window');
  const particles = useMemo(
    () =>
      Array.from({ length: 56 }, (_, i) => ({
        x: ((i * 37) % 94) + 3,
        size: (i % 3) + 2,
        duration: 4200 + (i % 5) * 900,
        delay: (i % 6) * 450,
        alpha: 0.3 + (i % 4) * 0.16,
      })),
    []
  );

  const anims = useRef(particles.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    const loops = anims.map((val, idx) => {
      val.setValue(0);
      return Animated.loop(
        Animated.timing(val, {
          toValue: 1,
          duration: particles[idx].duration,
          delay: particles[idx].delay,
          useNativeDriver: true,
        })
      );
    });
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [anims, particles]);

  const { inner, mid, outer, innerOp, midOp } = MOOD_COLORS[mood];
  const resolvedInnerOp = intensity === 'ambient' ? '0.38' : innerOp;
  const resolvedMidOp = intensity === 'ambient' ? '0.24' : midOp;

  return (
    <View pointerEvents="none" style={styles.root}>
      <Svg width={width} height={height} style={styles.svg}>
        <Defs>
          <RadialGradient id="aura" cx="50%" cy="50%" rx="95%" ry="85%">
            <Stop offset="0%" stopColor={inner} stopOpacity={resolvedInnerOp} />
            <Stop offset="48%" stopColor={mid} stopOpacity={resolvedMidOp} />
            <Stop offset="100%" stopColor={outer} stopOpacity="1" />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width={width} height={height} fill={outer} />
        <Rect x="0" y="0" width={width} height={height} fill="url(#aura)" />
      </Svg>

      {particles.map((p, idx) => {
        const translateY = anims[idx].interpolate({
          inputRange: [0, 1],
          outputRange: [height * 0.95, -20],
        });
        return (
          <Animated.View
            key={idx}
            style={[
              styles.particle,
              {
                left: `${p.x}%`,
                width: p.size,
                height: p.size,
                borderRadius: p.size / 2,
                opacity: p.alpha,
                transform: [{ translateY }],
              },
            ]}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  svg: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  particle: {
    position: 'absolute',
    backgroundColor: '#FDE68A',
  },
});
