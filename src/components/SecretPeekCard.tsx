import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Eye, EyeOff, Lock } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { COLORS, RADIUS, SPACING } from '../theme/colors';
import { triggerImpact, triggerNotification } from '../utils/haptics';

interface SecretPeekCardProps {
  playerName: string;
  lockedSubtitle?: string;
  accentColor?: string;
  onPeekUnlock?: () => void;
  children: React.ReactNode;
}

export const SecretPeekCard: React.FC<SecretPeekCardProps> = ({
  playerName,
  lockedSubtitle = 'Tap to reveal your secret role & clue. Keep screen away from others!',
  accentColor = COLORS.gold,
  onPeekUnlock,
  children,
}) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const cardScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    setIsRevealed(false);
    cardScale.setValue(1);
  }, [playerName, cardScale]);

  const handleToggle = () => {
    const next = !isRevealed;
    setIsRevealed(next);
    if (next) {
      triggerNotification(Haptics.NotificationFeedbackType.Success);
      onPeekUnlock?.();
      Animated.sequence([
        Animated.spring(cardScale, {
          toValue: 1.03,
          friction: 5,
          useNativeDriver: true,
        }),
        Animated.spring(cardScale, {
          toValue: 1,
          friction: 7,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      triggerImpact(Haptics.ImpactFeedbackStyle.Light);
      Animated.spring(cardScale, {
        toValue: 1,
        friction: 7,
        useNativeDriver: true,
      }).start();
    }
  };

  return (
    <Animated.View
      style={[
        styles.card,
        {
          transform: [{ scale: cardScale }],
          borderColor: isRevealed ? accentColor : COLORS.borderLight,
          backgroundColor: isRevealed ? COLORS.surfaceElevated : COLORS.surface,
        },
      ]}
    >
      {isRevealed ? (
        <View style={styles.revealedContainer}>
          <View style={[styles.statusPill, { backgroundColor: `${accentColor}26` }]}>
            <Eye size={14} color={accentColor} />
            <Text style={[styles.statusPillText, { color: accentColor }]}>
              SECRET UNLOCKED
            </Text>
          </View>
          <View style={styles.secretContent}>{children}</View>
          <Pressable onPress={handleToggle} style={styles.hideBtn}>
            <EyeOff size={16} color={COLORS.text} />
            <Text style={styles.hideBtnText}>TAP TO HIDE</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.lockedContainer}>
          <View style={styles.lockCircle}>
            <Lock size={28} color={COLORS.textSecondary} />
          </View>
          <Text style={styles.playerLabel}>{playerName}&apos;s Secret Card</Text>
          <Text style={styles.lockedHint}>{lockedSubtitle}</Text>
          <Pressable
            onPress={handleToggle}
            style={[styles.revealBtn, { backgroundColor: COLORS.gold }]}
          >
            <Eye size={16} color="#090D18" />
            <Text style={styles.revealBtnText}>TAP TO REVEAL</Text>
          </Pressable>
        </View>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    width: '100%',
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    minHeight: 380,
    padding: SPACING.lg,
    justifyContent: 'center',
  },
  lockedContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  lockCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  playerLabel: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
  lockedHint: {
    color: COLORS.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 280,
  },
  revealBtn: {
    marginTop: 8,
    width: '100%',
    minHeight: 52,
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  revealBtnText: {
    color: '#090D18',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  revealedContainer: {
    alignItems: 'center',
    gap: SPACING.md,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  secretContent: {
    width: '100%',
    alignItems: 'center',
  },
  hideBtn: {
    width: '100%',
    minHeight: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  hideBtnText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
