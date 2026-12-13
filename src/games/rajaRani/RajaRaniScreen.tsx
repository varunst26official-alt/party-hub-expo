import React, { useEffect, useState } from 'react';
import {
  Alert,
  BackHandler,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  ArrowLeft,
  CheckCircle2,
  Crown,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trophy,
  UserCheck,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useParty } from '../../context/PartyContext';
import { AnimatedFadeSlide } from '../../components/AnimatedFadeSlide';
import { CinematicBackdrop } from '../../components/CinematicBackdrop';
import { SecretPeekCard } from '../../components/SecretPeekCard';
import { GameScreenProps } from '../../types/party';
import { COLORS, RADIUS, SPACING } from '../../theme/colors';
import { triggerImpact, triggerNotification } from '../../utils/haptics';
import {
  advanceFromDramaticReveal,
  advancePeekTurn,
  confirmRajaReveal,
  createRajaRaniGame,
  getRajaRaniStandings,
  getRolesForPlayerCount,
  RAJA_RANI_MAX_PLAYERS,
  RAJA_RANI_MIN_PLAYERS,
  RAJA_RANI_ROLES,
  RajaRaniState,
  submitPoliceGuess,
} from './engine';

export const RajaRaniScreen: React.FC<GameScreenProps> = ({ onExitToHub }) => {
  const { players, recordGamePoints } = useParty();
  const [selectedRounds, setSelectedRounds] = useState<number>(5);
  const [customRoundsText, setCustomRoundsText] = useState<string>('');
  const [gameState, setGameState] = useState<RajaRaniState | null>(null);
  const [hasPeekedCurrent, setHasPeekedCurrent] = useState(false);
  const [hasSyncedMvp, setHasSyncedMvp] = useState(false);

  const playerCountValid =
    players.length >= RAJA_RANI_MIN_PLAYERS && players.length <= RAJA_RANI_MAX_PLAYERS;

  useEffect(() => {
    if (gameState?.phase === 'game_over' && !hasSyncedMvp) {
      recordGamePoints('raja-rani', gameState.scores);
      setHasSyncedMvp(true);
      triggerNotification(Haptics.NotificationFeedbackType.Success);
    }
  }, [gameState, hasSyncedMvp, recordGamePoints]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (gameState && gameState.phase !== 'game_over') {
        Alert.alert('Leave Game?', 'Current Raja Rani match progress will be lost.', [
          { text: 'Stay', style: 'cancel' },
          { text: 'Exit to Hub', style: 'destructive', onPress: onExitToHub },
        ]);
      } else {
        onExitToHub();
      }
      return true;
    });
    return () => subscription.remove();
  }, [gameState, onExitToHub]);

  const handleStartGame = () => {
    if (!playerCountValid) return;
    const parsedCustom = parseInt(customRoundsText, 10);
    const rounds =
      customRoundsText.trim().length > 0 && !Number.isNaN(parsedCustom)
        ? Math.max(1, Math.min(30, parsedCustom))
        : selectedRounds;

    triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
    setHasSyncedMvp(false);
    setHasPeekedCurrent(false);
    setGameState(createRajaRaniGame(players, rounds));
  };

  const handleExit = () => {
    if (gameState && gameState.phase !== 'game_over') {
      Alert.alert('Leave Game?', 'Current Raja Rani match progress will be lost.', [
        { text: 'Stay', style: 'cancel' },
        { text: 'Exit to Hub', style: 'destructive', onPress: onExitToHub },
      ]);
      return;
    }
    onExitToHub();
  };

  const findPlayerName = (id: string) =>
    players.find((p) => p.id === id)?.name ?? 'Unknown';

  if (!gameState) {
    const rolePreview = playerCountValid ? getRolesForPlayerCount(players.length) : [];
    const thiefCount = rolePreview.filter((r) => r === 'Thirudan').length;

    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.topBar}>
          <Pressable onPress={onExitToHub} style={styles.backBtn}>
            <ArrowLeft size={20} color={COLORS.text} />
            <Text style={styles.backText}>Hub</Text>
          </Pressable>
          <Text style={styles.topTitle}>Raja Rani</Text>
          <View style={styles.topRightSpacer} />
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.heroCard}>
            <View style={styles.heroBadge}>
              <Crown size={20} color={COLORS.gold} />
              <Text style={styles.heroBadgeText}>ROYAL COURT CHIT GAME</Text>
            </View>
            <Text style={styles.heroTitle}>Raja, Rani &amp; Thirudan</Text>
            <Text style={styles.heroSub}>
              Pass the phone, peek your secret chit, and let the Police catch the Thief. Wrong
              guess lets the Thirudan steal all 500 Police points!
            </Text>
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Roster Check ({players.length} Players)</Text>
            {playerCountValid ? (
              <View style={styles.validBanner}>
                <CheckCircle2 size={18} color={COLORS.emerald} />
                <Text style={styles.validBannerText}>
                  Ready! Auto-scaled {players.length} roles ({thiefCount} Thirudan
                  {thiefCount > 1 ? 's' : ''}).
                </Text>
              </View>
            ) : (
              <View style={styles.errorBanner}>
                <ShieldAlert size={18} color={COLORS.crimson} />
                <Text style={styles.errorBannerText}>
                  Raja Rani requires {RAJA_RANI_MIN_PLAYERS}–{RAJA_RANI_MAX_PLAYERS} players. Update
                  your Friends Roster in the Hub.
                </Text>
              </View>
            )}

            {playerCountValid && (
              <View style={styles.rolesWrap}>
                {rolePreview.map((role, idx) => {
                  const meta = RAJA_RANI_ROLES[role];
                  return (
                    <View
                      key={`${role}-${idx}`}
                      style={[styles.roleChip, { borderColor: `${meta.accentColor}55` }]}
                    >
                      <Text style={[styles.roleChipText, { color: meta.accentColor }]}>
                        {meta.displayName} ({meta.basePoints})
                      </Text>
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Number of Rounds</Text>
            <View style={styles.roundPresetRow}>
              {[5, 10, 15].map((count) => {
                const active = customRoundsText.trim() === '' && selectedRounds === count;
                return (
                  <Pressable
                    key={count}
                    onPress={() => {
                      setCustomRoundsText('');
                      setSelectedRounds(count);
                    }}
                    style={[styles.roundPresetBtn, active && styles.roundPresetBtnActive]}
                  >
                    <Text
                      style={[
                        styles.roundPresetText,
                        active && styles.roundPresetTextActive,
                      ]}
                    >
                      {count} Rounds
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <TextInput
              value={customRoundsText}
              onChangeText={setCustomRoundsText}
              keyboardType="number-pad"
              placeholder="Or enter custom rounds (1–30)"
              placeholderTextColor={COLORS.textMuted}
              style={styles.customInput}
            />
          </View>

          <Pressable
            disabled={!playerCountValid}
            onPress={handleStartGame}
            style={[styles.primaryBtn, !playerCountValid && styles.btnDisabled]}
          >
            <Text style={styles.primaryBtnText}>Deal Secret Chits</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const currentPeekPlayer = gameState.players[gameState.peekIndex];
  const currentPeekRole = currentPeekPlayer
    ? RAJA_RANI_ROLES[gameState.assignments[currentPeekPlayer.id]]
    : null;

  return (
    <SafeAreaView style={styles.container}>
      <CinematicBackdrop mood="gold" intensity="ambient" />
      <View style={styles.topBar}>
        <Pressable onPress={handleExit} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.text} />
          <Text style={styles.backText}>Exit</Text>
        </Pressable>
        <Text style={styles.topTitle}>
          Round {gameState.currentRound} / {gameState.totalRounds}
        </Text>
        <View style={styles.topRightSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {gameState.phase === 'pass_and_peek' && currentPeekPlayer && currentPeekRole && (
          <View style={styles.phaseContainer}>
            <Text style={styles.phaseLabel}>
              PASS &amp; PEEK • PLAYER {gameState.peekIndex + 1} OF {gameState.players.length}
            </Text>
            <Text style={styles.phaseHeading}>Pass phone to {currentPeekPlayer.name}</Text>

            <SecretPeekCard
              playerName={currentPeekPlayer.name}
              accentColor={currentPeekRole.accentColor}
              onPeekUnlock={() => setHasPeekedCurrent(true)}
            >
              <View style={styles.secretRoleBox}>
                <Text style={[styles.secretRoleTitle, { color: currentPeekRole.accentColor }]}>
                  {currentPeekRole.displayName}
                </Text>
                <Text style={styles.secretRoleSub}>{currentPeekRole.tamilSubtitle}</Text>
                <View style={styles.pointsPill}>
                  <Text style={styles.pointsPillText}>{currentPeekRole.basePoints} PTS</Text>
                </View>
                <Text style={styles.secretRoleDesc}>{currentPeekRole.description}</Text>
              </View>
            </SecretPeekCard>

            <Pressable
              disabled={!hasPeekedCurrent}
              onPress={() => {
                triggerImpact(Haptics.ImpactFeedbackStyle.Light);
                setHasPeekedCurrent(false);
                setGameState((prev) => (prev ? advancePeekTurn(prev) : prev));
              }}
              style={[styles.primaryBtn, !hasPeekedCurrent && styles.btnDisabled]}
            >
              <Text style={styles.primaryBtnText}>
                {gameState.peekIndex + 1 >= gameState.players.length
                  ? 'All Peeked • Reveal Raja'
                  : 'Done • Pass to Next Player'}
              </Text>
            </Pressable>
          </View>
        )}

        {gameState.phase === 'raja_reveal' && (
          <AnimatedFadeSlide key={`raja-${gameState.currentRound}`} style={styles.phaseContainer}>
            <Text style={styles.phaseLabel}>COURT ASSEMBLES</Text>
            <View style={styles.announceCard}>
              <Crown size={40} color={COLORS.gold} />
              <Text style={styles.announceTitle}>
                {findPlayerName(gameState.rajaPlayerId)} is the RAJA!
              </Text>
              <Text style={styles.announceDesc}>
                Raja commands the court: &ldquo;Who is my Police / Mantri?&rdquo;
              </Text>
            </View>
            <Pressable
              onPress={() => {
                triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
                setGameState((prev) => (prev ? confirmRajaReveal(prev) : prev));
              }}
              style={styles.primaryBtn}
            >
              <Text style={styles.primaryBtnText}>Reveal Police &amp; Start Interrogation</Text>
            </Pressable>
          </AnimatedFadeSlide>
        )}

        {gameState.phase === 'police_interrogation' && (
          <View style={styles.phaseContainer}>
            <Text style={styles.phaseLabel}>INTERROGATION</Text>
            <View style={styles.policeBanner}>
              <UserCheck size={24} color="#3B82F6" />
              <View style={{ flex: 1 }}>
                <Text style={styles.policeBannerTitle}>
                  {findPlayerName(gameState.policePlayerId)} is the Police!
                </Text>
                <Text style={styles.policeBannerSub}>
                  Interrogate the court, then tap who you accuse of being the Thirudan.
                </Text>
              </View>
            </View>

            <Text style={styles.suspectHeading}>Tap Suspected Thirudan:</Text>
            <View style={styles.suspectGrid}>
              {gameState.players
                .filter(
                  (p) =>
                    p.id !== gameState.rajaPlayerId && p.id !== gameState.policePlayerId
                )
                .map((suspect) => (
                  <Pressable
                    key={suspect.id}
                    onPress={() => {
                      triggerImpact(Haptics.ImpactFeedbackStyle.Heavy);
                      setGameState((prev) => (prev ? submitPoliceGuess(prev, suspect.id) : prev));
                    }}
                    style={({ pressed }) => [
                      styles.suspectCard,
                      pressed && styles.suspectCardPressed,
                    ]}
                  >
                    <Text style={styles.suspectName}>{suspect.name}</Text>
                    <Text style={styles.suspectAction}>Accuse</Text>
                  </Pressable>
                ))}
            </View>
          </View>
        )}

        {gameState.phase === 'dramatic_reveal' && gameState.lastRoundResult && (
          <AnimatedFadeSlide key={`reveal-${gameState.currentRound}`} style={styles.phaseContainer}>
            <View
              style={[
                styles.verdictCard,
                {
                  borderColor: gameState.lastRoundResult.policeCaughtThief
                    ? COLORS.emerald
                    : COLORS.crimson,
                  backgroundColor: gameState.lastRoundResult.policeCaughtThief
                    ? COLORS.emeraldSoft
                    : COLORS.crimsonSoft,
                },
              ]}
            >
              <Text style={styles.verdictTitle}>
                {gameState.lastRoundResult.policeCaughtThief
                  ? 'THIRUDAN CAUGHT!'
                  : 'WRONG GUESS! THIEF STOLE 500 PTS!'}
              </Text>
              <Text style={styles.verdictSub}>
                Police ({findPlayerName(gameState.lastRoundResult.policePlayerId)}) accused{' '}
                {findPlayerName(gameState.lastRoundResult.suspectedPlayerId)} (
                {
                  RAJA_RANI_ROLES[
                    gameState.lastRoundResult.assignments[
                      gameState.lastRoundResult.suspectedPlayerId
                    ]
                  ].displayName
                }
                ).
              </Text>
            </View>

            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Round {gameState.currentRound} Chits</Text>
              {gameState.players.map((p) => {
                const role = gameState.lastRoundResult!.assignments[p.id];
                const meta = RAJA_RANI_ROLES[role];
                const pts = gameState.lastRoundResult!.roundPoints[p.id] ?? 0;
                return (
                  <View key={p.id} style={styles.revealRow}>
                    <View>
                      <Text style={styles.revealName}>{p.name}</Text>
                      <Text style={[styles.revealRole, { color: meta.accentColor }]}>
                        {meta.displayName}
                      </Text>
                    </View>
                    <Text style={styles.revealPts}>+{pts} pts</Text>
                  </View>
                );
              })}
            </View>

            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Match Standings</Text>
              {getRajaRaniStandings(gameState).map((row, idx) => (
                <View key={row.player.id} style={styles.revealRow}>
                  <Text style={styles.revealName}>
                    #{idx + 1} {row.player.name}
                  </Text>
                  <Text style={styles.totalPts}>{row.points} pts</Text>
                </View>
              ))}
            </View>

            <Pressable
              onPress={() => {
                triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
                setHasPeekedCurrent(false);
                setGameState((prev) => (prev ? advanceFromDramaticReveal(prev) : prev));
              }}
              style={styles.primaryBtn}
            >
              <Text style={styles.primaryBtnText}>
                {gameState.currentRound >= gameState.totalRounds
                  ? 'View Final Podium'
                  : `Start Round ${gameState.currentRound + 1}`}
              </Text>
            </Pressable>
          </AnimatedFadeSlide>
        )}

        {gameState.phase === 'game_over' && (
          <View style={styles.phaseContainer}>
            <View style={styles.announceCard}>
              <Trophy size={44} color={COLORS.gold} />
              <Text style={styles.announceTitle}>
                {getRajaRaniStandings(gameState)[0]?.player.name} Wins Raja Rani!
              </Text>
              <View style={styles.mvpSyncedBadge}>
                <Sparkles size={14} color={COLORS.emerald} />
                <Text style={styles.mvpSyncedText}>Synced to Night MVP Leaderboard</Text>
              </View>
            </View>

            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Final Scoreboard</Text>
              {getRajaRaniStandings(gameState).map((row, idx) => (
                <View key={row.player.id} style={styles.revealRow}>
                  <Text style={styles.revealName}>
                    #{idx + 1} {row.player.name}
                  </Text>
                  <Text style={styles.totalPts}>{row.points} pts</Text>
                </View>
              ))}
            </View>

            <Pressable
              onPress={() => {
                setHasSyncedMvp(false);
                setHasPeekedCurrent(false);
                setGameState(null);
              }}
              style={styles.primaryBtn}
            >
              <RotateCcw size={18} color="#fff" />
              <Text style={styles.primaryBtnText}>Play Again</Text>
            </Pressable>

            <Pressable onPress={onExitToHub} style={styles.secondaryBtn}>
              <Text style={styles.secondaryBtnText}>Back to Party Hub</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const RAJA_THEME = {
  bg: '#0D0904',
  surface: '#1A1208',
  border: '#4A3416',
  primary: '#D97706',
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: RAJA_THEME.bg,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 28) + 14 : 0,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: RAJA_THEME.border,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  backText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '600',
  },
  topTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
  },
  topRightSpacer: {
    width: 60,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: SPACING.md,
    gap: SPACING.md,
    paddingBottom: 32,
  },
  heroCard: {
    backgroundColor: RAJA_THEME.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: RAJA_THEME.border,
    gap: SPACING.xs,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroBadgeText: {
    color: COLORS.gold,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  heroTitle: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: '800',
  },
  heroSub: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  sectionCard: {
    backgroundColor: RAJA_THEME.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: RAJA_THEME.border,
    gap: SPACING.sm,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  validBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.emeraldSoft,
    padding: SPACING.sm,
    borderRadius: RADIUS.sm,
  },
  validBannerText: {
    color: COLORS.emerald,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.crimsonSoft,
    padding: SPACING.sm,
    borderRadius: RADIUS.sm,
  },
  errorBannerText: {
    color: COLORS.crimson,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  rolesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  roleChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    backgroundColor: COLORS.surfaceMuted,
  },
  roleChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  roundPresetRow: {
    flexDirection: 'row',
    gap: 8,
  },
  roundPresetBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
  },
  roundPresetBtnActive: {
    borderColor: COLORS.gold,
    backgroundColor: COLORS.goldSoft,
  },
  roundPresetText: {
    color: COLORS.textSecondary,
    fontWeight: '600',
    fontSize: 13,
  },
  roundPresetTextActive: {
    color: COLORS.gold,
  },
  customInput: {
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: COLORS.text,
    fontSize: 14,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 15,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryBtn: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '600',
  },
  btnDisabled: {
    opacity: 0.45,
  },
  phaseContainer: {
    gap: SPACING.md,
  },
  phaseLabel: {
    color: COLORS.gold,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    textAlign: 'center',
  },
  phaseHeading: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  secretRoleBox: {
    alignItems: 'center',
    gap: 6,
  },
  secretRoleTitle: {
    fontSize: 28,
    fontWeight: '900',
  },
  secretRoleSub: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  pointsPill: {
    backgroundColor: COLORS.surfaceMuted,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginVertical: 4,
  },
  pointsPillText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '800',
  },
  secretRoleDesc: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 260,
  },
  announceCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  announceTitle: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  announceDesc: {
    color: COLORS.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  policeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: '#3B82F655',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  policeBannerTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '800',
  },
  policeBannerSub: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  suspectHeading: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  suspectGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  suspectCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    gap: 4,
  },
  suspectCardPressed: {
    borderColor: COLORS.crimson,
    backgroundColor: COLORS.crimsonSoft,
  },
  suspectName: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
  },
  suspectAction: {
    color: COLORS.crimson,
    fontSize: 12,
    fontWeight: '700',
  },
  verdictCard: {
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    padding: SPACING.lg,
    gap: 6,
    alignItems: 'center',
  },
  verdictTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '900',
    textAlign: 'center',
  },
  verdictSub: {
    color: COLORS.textSecondary,
    fontSize: 14,
    textAlign: 'center',
  },
  revealRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  revealName: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  revealRole: {
    fontSize: 12,
    fontWeight: '700',
  },
  revealPts: {
    color: COLORS.emerald,
    fontSize: 14,
    fontWeight: '800',
  },
  totalPts: {
    color: COLORS.gold,
    fontSize: 15,
    fontWeight: '800',
  },
  mvpSyncedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.emeraldSoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  mvpSyncedText: {
    color: COLORS.emerald,
    fontSize: 12,
    fontWeight: '700',
  },
});
