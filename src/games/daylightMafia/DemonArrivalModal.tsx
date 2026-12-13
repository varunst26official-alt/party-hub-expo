import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { CinematicBackdrop } from '../../components/CinematicBackdrop';
import { COLORS, RADIUS, SPACING } from '../../theme/colors';
import { triggerImpact } from '../../utils/haptics';
import { speakBeat, stopNarration } from '../../utils/speech';
import { DEMON_IMAGES } from './demonImages';
import { DemonLore } from './demons';

interface DemonArrivalModalProps {
  visible: boolean;
  demon: DemonLore;
  demonCount: number;
  onStartDiscussion: () => void;
}

export const DemonArrivalModal: React.FC<DemonArrivalModalProps> = ({
  visible,
  demon,
  demonCount,
  onStartDiscussion,
}) => {
  const [lang, setLang] = useState<'en' | 'ta'>('en');
  const [voiceOn, setVoiceOn] = useState(true);
  const [revealed, setRevealed] = useState(false);

  const mono1Opacity = useRef(new Animated.Value(0)).current;
  const mono2Opacity = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.85)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const shakeX = useRef(new Animated.Value(0)).current;
  const portraitFloat = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(portraitFloat, { toValue: -7, duration: 1400, useNativeDriver: true }),
        Animated.timing(portraitFloat, { toValue: 0, duration: 1400, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [portraitFloat]);

  const isTa = lang === 'ta';
  const line1 = isTa
    ? '“ஊர் எல்லையில ஒரு விசித்திரமான நிழல் நுழைஞ்சிருக்கு...”'
    : '“A cold shadow crosses the village border as dusk settles...”';
  const line2 = isTa
    ? `“இருட்டு விழுந்ததும் பூட்டிய கதவுகளுக்குள்ள புகுந்து, சத்தம் வராம ஒருத்தரோட மூச்ச நிறுத்தும்!”`
    : `“Tonight ${demonCount > 1 ? `${demonCount} Demons slip` : 'it slips'} past locked doors and silences one victim’s scream before sunrise!”`;

  useEffect(() => {
    if (!visible) {
      stopNarration();
      return;
    }

    setRevealed(false);
    mono1Opacity.setValue(0);
    mono2Opacity.setValue(0);
    cardScale.setValue(0.85);
    cardOpacity.setValue(0);
    shakeX.setValue(0);
    stopNarration();

    let cancel1: (() => void) | undefined;
    let cancel2: (() => void) | undefined;
    let cancel3: (() => void) | undefined;
    let cancelled = false;

    const tStart = setTimeout(() => {
      if (cancelled) return;
      Animated.timing(mono1Opacity, { toValue: 1, duration: 650, useNativeDriver: true }).start();
      cancel1 = speakBeat(line1.replace(/[“”]/g, ''), lang, voiceOn, {
        rate: 0.84,
        pitch: 0.78,
        onDone: () => {
          if (cancelled) return;
          Animated.timing(mono2Opacity, { toValue: 1, duration: 650, useNativeDriver: true }).start();
          cancel2 = speakBeat(line2.replace(/[“”]/g, ''), lang, voiceOn, {
            rate: 0.85,
            pitch: 0.75,
            onDone: () => {
              if (cancelled) return;
              setRevealed(true);
              triggerImpact(Haptics.ImpactFeedbackStyle.Heavy);
              Animated.parallel([
                Animated.timing(cardOpacity, { toValue: 1, duration: 450, useNativeDriver: true }),
                Animated.spring(cardScale, { toValue: 1, friction: 6, useNativeDriver: true }),
                Animated.sequence([
                  Animated.timing(shakeX, { toValue: -10, duration: 55, useNativeDriver: true }),
                  Animated.timing(shakeX, { toValue: 10, duration: 55, useNativeDriver: true }),
                  Animated.timing(shakeX, { toValue: -6, duration: 55, useNativeDriver: true }),
                  Animated.timing(shakeX, { toValue: 0, duration: 55, useNativeDriver: true }),
                ]),
              ]).start();
              cancel3 = speakBeat(
                isTa ? `${demon.name} ஊருக்குள்ள வந்துட்டான்!` : `${demon.name} has entered the village!`,
                lang,
                voiceOn,
                { rate: 0.82, pitch: 0.72 }
              );
            },
          });
        },
      });
    }, 200);

    return () => {
      cancelled = true;
      clearTimeout(tStart);
      cancel1?.();
      cancel2?.();
      cancel3?.();
      stopNarration();
    };
  }, [
    visible,
    demon.name,
    lang,
    voiceOn,
    line1,
    line2,
    isTa,
    mono1Opacity,
    mono2Opacity,
    cardOpacity,
    cardScale,
    shakeX,
  ]);

  const roastLine = isTa
    ? '“ஹீலரும் ஹண்டரும் உஷாரா இல்லன்னா ஊரே காலி!”'
    : '“The Healer and Hunter better stay sharp — tonight won’t be easy!”';

  return (
    <Modal visible={visible} animationType="fade" presentationStyle="fullScreen">
      <SafeAreaView style={styles.container}>
        <CinematicBackdrop mood="crimson" />

        <Animated.View style={[styles.stage, { transform: [{ translateX: shakeX }] }]}>
          <View style={styles.topControls}>
            <Pressable onPress={() => setVoiceOn((v) => !v)} style={styles.pillBtn}>
              <Text style={styles.pillText}>{voiceOn ? '🗣️ Voice' : '🔇 Muted'}</Text>
            </Pressable>
            <Pressable
              onPress={() => setLang((l) => (l === 'en' ? 'ta' : 'en'))}
              style={styles.pillBtn}
            >
              <Text style={styles.pillText}>{isTa ? '🌐 தமிழ்' : '🌐 EN'}</Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <Text style={styles.eyebrow}>
              {isTa ? '👹 அரக்கன் வருகை' : '👹 DEMON AWAKENS'}
            </Text>

            <View style={styles.monologueBox}>
              <Animated.Text style={[styles.monoLine, { opacity: mono1Opacity }]}>
                {line1}
              </Animated.Text>
              <Animated.Text style={[styles.monoLine, { opacity: mono2Opacity }]}>
                {line2}
              </Animated.Text>
            </View>

            {revealed && (
              <Animated.View
                style={[
                  styles.revealBox,
                  { opacity: cardOpacity, transform: [{ scale: cardScale }] },
                ]}
              >
                <Animated.View
                  style={[
                    styles.portraitFrame,
                    { transform: [{ translateY: portraitFloat }] },
                  ]}
                >
                  <Animated.Image
                    source={DEMON_IMAGES[demon.imageIndex] ?? DEMON_IMAGES[0]}
                    style={styles.portraitImg}
                    resizeMode="cover"
                  />
                </Animated.View>

                <Text style={styles.demonHeadline}>
                  {demon.name.toUpperCase()} — {demon.horrorTitle.toUpperCase()}
                </Text>

                <Text style={styles.loreSub}>
                  {demon.origin} • {isTa ? demon.horrorTa : demon.horrorEn}
                </Text>

                <View style={styles.roastBox}>
                  <Text style={styles.roastText}>🔥 {roastLine}</Text>
                </View>

                <Pressable
                  onPress={() => {
                    stopNarration();
                    onStartDiscussion();
                  }}
                  style={styles.startBtn}
                >
                  <Text style={styles.startBtnText}>
                    {isTa ? '5:00 விவாதத்தைத் தொடங்கு →' : 'Start 5:00 Discussion →'}
                  </Text>
                </Pressable>
              </Animated.View>
            )}
          </ScrollView>
        </Animated.View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050814' },
  stage: { flex: 1 },
  topControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 28) + 34 : 24,
    paddingBottom: 6,
    zIndex: 10,
  },
  pillBtn: {
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  pillText: { color: COLORS.text, fontSize: 12, fontWeight: '800' },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
    gap: 14,
  },
  eyebrow: {
    color: '#FCA5A5',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 2,
    textAlign: 'center',
  },
  monologueBox: { alignItems: 'center', gap: 10, maxWidth: 340 },
  monoLine: {
    color: COLORS.textSecondary,
    fontSize: 16,
    fontWeight: '600',
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 24,
  },
  revealBox: { width: '100%', alignItems: 'center', gap: 12, marginTop: 6 },
  portraitFrame: {
    width: 144,
    height: 144,
    borderRadius: 24,
    borderWidth: 2.5,
    borderColor: COLORS.crimson,
    overflow: 'hidden',
    backgroundColor: COLORS.surface,
    shadowColor: COLORS.crimson,
    shadowOpacity: 0.65,
    shadowRadius: 20,
    elevation: 12,
  },
  portraitImg: { width: '100%', height: '100%' },
  demonHeadline: {
    color: '#FCA5A5',
    fontSize: 26,
    fontWeight: '900',
    textAlign: 'center',
    lineHeight: 30,
  },
  loreSub: {
    color: COLORS.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 340,
  },
  roastBox: {
    backgroundColor: COLORS.goldSoft,
    borderWidth: 1.5,
    borderColor: `${COLORS.gold}66`,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    width: '100%',
  },
  roastText: {
    color: '#FDE68A',
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 19,
  },
  startBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: RADIUS.md,
    paddingVertical: 16,
    width: '100%',
    alignItems: 'center',
    marginTop: 4,
  },
  startBtnText: { color: '#090D18', fontSize: 15, fontWeight: '900' },
});
