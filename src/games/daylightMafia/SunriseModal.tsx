import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Line } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { CinematicBackdrop } from '../../components/CinematicBackdrop';
import { COLORS, RADIUS, SPACING } from '../../theme/colors';
import { triggerImpact, triggerNotification } from '../../utils/haptics';
import { speakBeat, stopNarration } from '../../utils/speech';
import { MafiaRoundHistoryEntry } from './engine';

interface SunriseModalProps {
  visible: boolean;
  roundNumber: number;
  summary: MafiaRoundHistoryEntry | null;
  findName: (id: string | null) => string;
  isGameOverAfter: boolean;
  onContinue: () => void;
}

const ROASTS = {
  en: {
    murder: [
      '“Bro trusted the wrong friend and didn’t even see it coming.”',
      '“Rest in peace, legend. Next time maybe don’t suspect the Healer!”',
      '“Talked all round and still got eliminated first. Tough luck!”',
    ],
    saved: [
      '“The Demon really thought it had a clean kill. Healer said: NOT TODAY!”',
      '“The Demon wasted an entire night for nothing. Truly embarrassing.”',
      '“Healer read the Demon’s mind like an open book!”',
    ],
    evicted: [
      '“Pack your bags, legend. Nobody bought that alibi for two seconds!”',
      '“All that confident acting... straight out the village gate!”',
      '“Voted out by your own crew. Better luck next life!”',
    ],
  },
  ta: {
    murder: [
      '“நல்லா நடிச்சவங்கள நம்புனா இப்படித்தான்... அடுத்த ரவுண்ட்லயாவது உஷாரா இருங்க!”',
      '“பாவம், கடைசி வரைக்கும் அரக்கன் யாருன்னு தெரியாமலே போய்ட்டாரு!”',
      '“இவ்ளோ அமைதியா இருந்தும் தூக்கிட்டாங்கன்னா, அரக்கன் பக்கத்துலயே இருக்குன்னு அர்த்தம்!”',
    ],
    saved: [
      '“அரக்கன் பயங்கரமா பிளான் போட்டுச்சு... ஆனா ஹீலர் மொத்தமா கவுத்துட்டாரு!”',
      '“ஒரு நைட் ஃபுல்லா கஷ்டப்பட்டு ஒண்ணுமே நடக்கலையே அரக்கா!”',
      '“ஹீலர் மாஸ் காட்டிட்டாரு! அரக்கன் மூஞ்சிய இப்போ பாக்கணுமே!”',
    ],
    evicted: [
      '“பேக் எடுத்துட்டு கிளம்புங்க பாஸ்... உங்க கதைய யாருமே நம்பல!”',
      '“இவ்ளோ நேரம் கத்தி பேசுனது எல்லாம் வேஸ்ட்டா போச்சே!”',
      '“நான் இல்லன்னு சத்தியம் பண்ணியும் ஊரே சேர்ந்து வெளிய அனுப்பிருச்சு!”',
    ],
  },
};

export const SunriseModal: React.FC<SunriseModalProps> = ({
  visible,
  roundNumber,
  summary,
  findName,
  isGameOverAfter,
  onContinue,
}) => {
  const { width, height } = useWindowDimensions();
  const [lang, setLang] = useState<'en' | 'ta'>('en');
  const [voiceOn, setVoiceOn] = useState(true);
  const [revealed, setRevealed] = useState(false);

  const mono1Opacity = useRef(new Animated.Value(0)).current;
  const mono2Opacity = useRef(new Animated.Value(0)).current;
  const verdictScale = useRef(new Animated.Value(0.85)).current;
  const verdictOpacity = useRef(new Animated.Value(0)).current;
  const shakeX = useRef(new Animated.Value(0)).current;
  const flashOpacity = useRef(new Animated.Value(0)).current;
  const healRing1 = useRef(new Animated.Value(0.4)).current;
  const healOpacity = useRef(new Animated.Value(0)).current;
  const evictFlyX = useRef(new Animated.Value(0)).current;
  const evictFlyOpacity = useRef(new Animated.Value(1)).current;

  const isMurdered = Boolean(summary && !summary.wasSaved && summary.murderedPlayerId);
  const isSaved = Boolean(summary?.wasSaved);
  const victimName = summary?.murderedPlayerId ? findName(summary.murderedPlayerId) : '';
  const votedOutName = summary?.votedOutPlayerId ? findName(summary.votedOutPlayerId) : '';
  const isTa = lang === 'ta';

  const roastLine = useMemo(() => {
    const key: 'murder' | 'saved' | 'evicted' = isSaved
      ? 'saved'
      : isMurdered
      ? 'murder'
      : 'evicted';
    const list = ROASTS[lang][key];
    return list[roundNumber % list.length];
  }, [lang, isSaved, isMurdered, roundNumber]);

  const mLine1 = isTa
    ? '“ராத்திரி முடிஞ்சு விடிய ஆரம்பிக்குது... ஊரே அமைதியா இருக்கு...”'
    : '“The long night fades as golden light breaks over the town...”';
  const mLine2 = isSaved
    ? isTa
      ? '“ஆபத்து வாசல் வரைக்கும் வந்துச்சு... ஆனா ஹீலர் சரியான நேரத்துல காப்பாத்திட்டார்!”'
      : '“Shadows moved in the dark, yet the Healer stood watch at the right door...”'
    : isMurdered
    ? isTa
      ? '“இருட்டுல யார் நடமாடுனாங்கன்னு தெரியல... ஆனா ஒரு வீடு மட்டும் திறக்கவே இல்ல...”'
      : '“Footsteps echoed in the dark... and one house stayed silent at dawn.”'
    : isTa
    ? '“ஊர் மக்கள் எல்லாரும் சதுக்கத்துல காத்திருக்காங்க...”'
    : '“Everyone gathers in the square as dawn breaks.”';

  useEffect(() => {
    if (!visible || !summary) {
      stopNarration();
      return;
    }
    setRevealed(false);
    mono1Opacity.setValue(0);
    mono2Opacity.setValue(0);
    verdictScale.setValue(0.85);
    verdictOpacity.setValue(0);
    shakeX.setValue(0);
    flashOpacity.setValue(0);
    healRing1.setValue(0.4);
    healOpacity.setValue(0);
    evictFlyX.setValue(0);
    evictFlyOpacity.setValue(1);
    stopNarration();

    let cancel1: (() => void) | undefined;
    let cancel2: (() => void) | undefined;
    let cancel3: (() => void) | undefined;
    let cancelled = false;

    const tStart = setTimeout(() => {
      if (cancelled) return;
      Animated.timing(mono1Opacity, { toValue: 1, duration: 650, useNativeDriver: true }).start();
      cancel1 = speakBeat(mLine1.replace(/[“”]/g, ''), lang, voiceOn, {
        rate: 0.84,
        pitch: 0.78,
        onDone: () => {
          if (cancelled) return;
          Animated.timing(mono2Opacity, { toValue: 1, duration: 650, useNativeDriver: true }).start();
          cancel2 = speakBeat(mLine2.replace(/[“”]/g, ''), lang, voiceOn, {
            rate: 0.85,
            pitch: 0.75,
            onDone: () => {
              if (cancelled) return;
              setRevealed(true);
              Animated.parallel([
                Animated.timing(verdictOpacity, { toValue: 1, duration: 450, useNativeDriver: true }),
                Animated.spring(verdictScale, { toValue: 1, friction: 6, useNativeDriver: true }),
              ]).start();

              if (isMurdered) {
                triggerImpact(Haptics.ImpactFeedbackStyle.Heavy);
                Animated.parallel([
                  Animated.sequence([
                    Animated.timing(flashOpacity, { toValue: 0.7, duration: 100, useNativeDriver: true }),
                    Animated.timing(flashOpacity, { toValue: 0, duration: 550, useNativeDriver: true }),
                  ]),
                  Animated.sequence([
                    Animated.timing(shakeX, { toValue: -12, duration: 55, useNativeDriver: true }),
                    Animated.timing(shakeX, { toValue: 12, duration: 55, useNativeDriver: true }),
                    Animated.timing(shakeX, { toValue: -8, duration: 55, useNativeDriver: true }),
                    Animated.timing(shakeX, { toValue: 8, duration: 55, useNativeDriver: true }),
                    Animated.timing(shakeX, { toValue: 0, duration: 55, useNativeDriver: true }),
                  ]),
                ]).start();
              } else if (isSaved) {
                triggerNotification(Haptics.NotificationFeedbackType.Success);
                healOpacity.setValue(0.95);
                Animated.parallel([
                  Animated.timing(healRing1, { toValue: 7.5, duration: 1500, useNativeDriver: true }),
                  Animated.timing(healOpacity, { toValue: 0, duration: 1500, useNativeDriver: true }),
                ]).start();
              }

              if (summary.votedOutPlayerId) {
                setTimeout(() => {
                  Animated.parallel([
                    Animated.timing(evictFlyX, { toValue: 340, duration: 900, useNativeDriver: true }),
                    Animated.timing(evictFlyOpacity, { toValue: 0, duration: 900, useNativeDriver: true }),
                  ]).start();
                }, 500);
              }

              const spokenOutcome = isSaved
                ? isTa
                  ? 'ஹீலர் காப்பாத்திட்டார்!'
                  : 'Healed and saved by the Healer!'
                : isMurdered
                ? isTa
                  ? `${victimName} கொலை செய்யப்பட்டார்!`
                  : `${victimName} was murdered!`
                : isTa
                ? 'அமைதியான விடியல்.'
                : 'Quiet sunrise.';
              cancel3 = speakBeat(spokenOutcome, lang, voiceOn, {
                rate: isSaved ? 0.88 : 0.80,
                pitch: isSaved ? 0.88 : 0.70,
              });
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
    summary,
    lang,
    voiceOn,
    isMurdered,
    isSaved,
    isTa,
    victimName,
    mLine1,
    mLine2,
    mono1Opacity,
    mono2Opacity,
    verdictOpacity,
    verdictScale,
    shakeX,
    flashOpacity,
    healRing1,
    healOpacity,
    evictFlyX,
    evictFlyOpacity,
  ]);

  if (!summary) return null;

  const mood: 'crimson' | 'emerald' | 'gold' = !revealed
    ? 'gold'
    : isSaved
    ? 'emerald'
    : isMurdered
    ? 'crimson'
    : 'gold';

  return (
    <Modal visible={visible} animationType="fade" presentationStyle="fullScreen">
      <SafeAreaView style={styles.container}>
        <CinematicBackdrop mood={mood} />

        <Animated.View style={[styles.stage, { transform: [{ translateX: shakeX }] }]}>
          <Animated.View pointerEvents="none" style={[styles.redFlash, { opacity: flashOpacity }]} />

          {revealed && isMurdered && (
            <View pointerEvents="none" style={styles.slashOverlay}>
              <Svg width={width} height={height} viewBox="0 0 100 100" preserveAspectRatio="none">
                <Line
                  x1="5"
                  y1="95"
                  x2="95"
                  y2="5"
                  stroke="#FECACA"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </Svg>
            </View>
          )}

          {revealed && isSaved && (
            <Animated.View
              pointerEvents="none"
              style={[styles.healRing, { opacity: healOpacity, transform: [{ scale: healRing1 }] }]}
            />
          )}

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
              {isTa ? `☀️ விடியல் • ரவுண்ட் ${roundNumber}` : `☀️ SUNRISE • ROUND ${roundNumber}`}
            </Text>

            <View style={styles.monologueBox}>
              <Animated.Text style={[styles.monoLine, { opacity: mono1Opacity }]}>
                {mLine1}
              </Animated.Text>
              <Animated.Text style={[styles.monoLine, { opacity: mono2Opacity }]}>
                {mLine2}
              </Animated.Text>
            </View>

            {revealed && (
              <Animated.View
                style={[
                  styles.verdictBox,
                  { opacity: verdictOpacity, transform: [{ scale: verdictScale }] },
                ]}
              >
                <Text style={styles.verdictEmoji}>
                  {isSaved ? '💚' : isMurdered ? '💀' : '🌅'}
                </Text>
                <Text
                  style={[
                    styles.verdictTitle,
                    {
                      color: isSaved
                        ? COLORS.emerald
                        : isMurdered
                        ? '#FCA5A5'
                        : '#FDE68A',
                    },
                  ]}
                >
                  {isSaved
                    ? isTa
                      ? 'ஹீலர் காப்பாத்திட்டார்!'
                      : 'HEALED & SAVED!'
                    : isMurdered
                    ? isTa
                      ? `${victimName} கொலை செய்யப்பட்டார்!`
                      : `${victimName.toUpperCase()} WAS MURDERED!`
                    : isTa
                    ? 'அமைதியான விடியல்'
                    : 'QUIET SUNRISE'}
                </Text>

                <View style={styles.roastBox}>
                  <Text style={styles.roastText}>🔥 {roastLine}</Text>
                </View>

                {summary.votedOutPlayerId && (
                  <Animated.View
                    style={[
                      styles.evictBadge,
                      { opacity: evictFlyOpacity, transform: [{ translateX: evictFlyX }] },
                    ]}
                  >
                    <Text style={styles.evictBadgeText}>
                      👋 {votedOutName} — {isTa ? 'வெளியேற்றப்பட்டார்!' : 'THROWN OUT!'}
                    </Text>
                  </Animated.View>
                )}

                <View style={styles.voteCard}>
                  <Text style={styles.voteTitle}>
                    {isTa ? 'ஓட்டு முடிவு' : 'TOWN VOTE VERDICT'}
                  </Text>
                  <Text style={styles.voteDesc}>
                    {summary.votedOutPlayerId
                      ? isTa
                        ? `🚪 ${votedOutName} ஊரை விட்டு வெளியேற்றப்பட்டார்!`
                        : `🚪 ${votedOutName} was eliminated by the town!`
                      : isTa
                      ? 'யாரும் வெளியேற்றப்படவில்லை.'
                      : 'Vote tied or skipped — no one was eliminated.'}
                  </Text>
                </View>

                <Pressable
                  onPress={() => {
                    stopNarration();
                    onContinue();
                  }}
                  style={styles.continueBtn}
                >
                  <Text style={styles.continueBtnText}>
                    {isGameOverAfter
                      ? isTa
                        ? 'இறுதி முடிவைப் பார் →'
                        : 'View Final Winners →'
                      : isTa
                      ? 'அடுத்த ரவுண்ட் (விவாதம்) →'
                      : 'Next Round (Discussion) →'}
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
  redFlash: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: COLORS.crimson,
  },
  slashOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.75,
  },
  healRing: {
    position: 'absolute',
    top: '45%',
    left: '50%',
    marginLeft: -80,
    marginTop: -80,
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 4,
    borderColor: '#6EE7B7',
  },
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
    color: '#FDE68A',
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
  verdictBox: { width: '100%', alignItems: 'center', gap: 12, marginTop: 4 },
  verdictEmoji: { fontSize: 72 },
  verdictTitle: { fontSize: 28, fontWeight: '900', textAlign: 'center' },
  roastBox: {
    backgroundColor: COLORS.goldSoft,
    borderWidth: 1.5,
    borderColor: `${COLORS.gold}66`,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    width: '100%',
  },
  roastText: {
    color: '#FDE68A',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 20,
  },
  evictBadge: {
    backgroundColor: COLORS.goldSoft,
    borderWidth: 1.5,
    borderColor: COLORS.gold,
    borderRadius: RADIUS.md,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  evictBadgeText: { color: '#FDE68A', fontSize: 14, fontWeight: '900' },
  voteCard: {
    backgroundColor: 'rgba(17, 24, 41, 0.88)',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    width: '100%',
    alignItems: 'center',
    gap: 6,
  },
  voteTitle: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  voteDesc: { color: COLORS.text, fontSize: 15, fontWeight: '700', textAlign: 'center' },
  continueBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: RADIUS.md,
    paddingVertical: 16,
    width: '100%',
    alignItems: 'center',
    marginTop: 4,
  },
  continueBtnText: { color: '#090D18', fontSize: 15, fontWeight: '900' },
});
