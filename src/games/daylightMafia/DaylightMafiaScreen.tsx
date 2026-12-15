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
  View,
} from 'react-native';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  KeyRound,
  Moon,
  RotateCcw,
  Shield,
  ShieldAlert,
  Sparkles,
  Sun,
  Sunrise,
  Trophy,
  Vote,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useParty } from '../../context/PartyContext';
import { AnimatedFadeSlide } from '../../components/AnimatedFadeSlide';
import { CinematicBackdrop } from '../../components/CinematicBackdrop';
import { SecretPeekCard } from '../../components/SecretPeekCard';
import { GameScreenProps } from '../../types/party';
import { COLORS, RADIUS, SPACING } from '../../theme/colors';
import { triggerImpact, triggerNotification } from '../../utils/haptics';
import { DemonArrivalModal } from './DemonArrivalModal';
import { SunriseModal } from './SunriseModal';
import {
  advanceAfterSunrise,
  advanceReviewTurn,
  checkMafiaWinCondition,
  createDaylightMafiaGame,
  DAYLIGHT_MAFIA_MAX_PLAYERS,
  DAYLIGHT_MAFIA_MIN_PLAYERS,
  DaylightMafiaState,
  DISCUSSION_DURATION_SECONDS,
  getAlivePlayers,
  getCurrentDayVoter,
  getCurrentReviewPlayer,
  getMafiaRoleDistribution,
  MAFIA_ROLES,
  proceedToDayVote,
  proceedToDiscussionFromArrival,
  revealDoctor,
  submitUnifiedTurn,
  triggerDemonReveal,
  triggerSunrise,
} from './engine';

const PHASE_STEPS = ['1. Review', '2. Discuss', '3. Vote & Act', '4. Sunrise'] as const;

export const DaylightMafiaScreen: React.FC<GameScreenProps> = ({ onExitToHub }) => {
  const {
    players,
    usedClueWords,
    usedDemonNames,
    markClueUsed,
    markDemonUsed,
    recordGamePoints,
  } = useParty();
  const [gameState, setGameState] = useState<DaylightMafiaState | null>(null);
  const [hasPeeked, setHasPeeked] = useState(false);
  const [votePick, setVotePick] = useState<string | 'skip' | null>(null);
  const [actionPick, setActionPick] = useState<string | null>(null);
  const [discussionSeconds, setDiscussionSeconds] = useState(DISCUSSION_DURATION_SECONDS);
  const [timerRunning, setTimerRunning] = useState(true);
  const [hasSyncedMvp, setHasSyncedMvp] = useState(false);

  const playerCountValid =
    players.length >= DAYLIGHT_MAFIA_MIN_PLAYERS && players.length <= DAYLIGHT_MAFIA_MAX_PLAYERS;

  useEffect(() => {
    if (gameState?.phase === 'game_over' && !hasSyncedMvp) {
      recordGamePoints('daylight-mafia', gameState.finalMvpPoints);
      setHasSyncedMvp(true);
      triggerNotification(Haptics.NotificationFeedbackType.Success);
    }
  }, [gameState, hasSyncedMvp, recordGamePoints]);

  useEffect(() => {
    if (gameState?.phase !== 'day_discussion' || !timerRunning) return;
    if (discussionSeconds <= 0) return;

    const id = setInterval(() => {
      setDiscussionSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [gameState?.phase, timerRunning, discussionSeconds]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (gameState && gameState.phase !== 'game_over') {
        Alert.alert('Leave Game?', 'Current Daylight Mafia match progress will be lost.', [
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
    triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
    const created = createDaylightMafiaGame(players, usedClueWords, usedDemonNames);
    markClueUsed(created.currentClue.word);
    markDemonUsed(created.currentDemon.name);
    setHasSyncedMvp(false);
    setHasPeeked(false);
    setVotePick(null);
    setActionPick(null);
    setDiscussionSeconds(DISCUSSION_DURATION_SECONDS);
    setTimerRunning(true);
    setGameState(created);
  };

  const handleExit = () => {
    if (gameState && gameState.phase !== 'game_over') {
      Alert.alert('Leave Game?', 'Current Daylight Mafia match progress will be lost.', [
        { text: 'Stay', style: 'cancel' },
        { text: 'Exit to Hub', style: 'destructive', onPress: onExitToHub },
      ]);
      return;
    }
    onExitToHub();
  };

  const findName = (id: string | null) =>
    id ? players.find((p) => p.id === id)?.name ?? 'Unknown' : 'None';

  if (!gameState) {
    const dist = playerCountValid ? getMafiaRoleDistribution(players.length) : null;

    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.topBar}>
          <Pressable onPress={onExitToHub} style={styles.backBtn}>
            <ArrowLeft size={20} color={COLORS.text} />
            <Text style={styles.backText}>Hub</Text>
          </Pressable>
          <Text style={styles.topTitle}>Demons &amp; Villagers</Text>
          <View style={styles.topRightSpacer} />
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.heroCard}>
            <View style={styles.heroBadge}>
              <Moon size={18} color={COLORS.crimson} />
              <Text style={styles.heroBadgeText}>100 FOLKLORE DEMONS • CLUE &amp; VOTE</Text>
            </View>
            <Text style={styles.heroTitle}>Demons &amp; Villagers</Text>
            <Text style={styles.heroSub}>
              1. Tap to review your Role &amp; Secret Clue. 2. Witness the Demon&apos;s arrival. 3.
              Debate for 5 mins. 4. Vote &amp; click Sunrise!
            </Text>
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Roster Check ({players.length} Players)</Text>
            {playerCountValid && dist ? (
              <>
                <View style={styles.validBanner}>
                  <CheckCircle2 size={18} color={COLORS.emerald} />
                  <Text style={styles.validBannerText}>
                    Ready! {dist.mafia} Demon{dist.mafia > 1 ? 's' : ''} • {dist.doctor} Healer •{' '}
                    {dist.detective} Hunter • {dist.villager} Villagers
                  </Text>
                </View>
                <View style={styles.rulesList}>
                  <Text style={styles.ruleItem}>
                    • 100 unique non-repeating Demons + 65+ Secret Clues.
                  </Text>
                  <Text style={styles.ruleItem}>
                    • Demon sees Category only; Villagers see the exact Secret Clue.
                  </Text>
                  <Text style={styles.ruleItem}>
                    • Weighted Vote: Hunter = 2 pts; Demon, Healer &amp; Villagers = 1 pt.
                  </Text>
                  <Text style={styles.ruleItem}>
                    • Only the Healer can reveal; Round 2+ goes straight to Discussion!
                  </Text>
                </View>
              </>
            ) : (
              <View style={styles.errorBanner}>
                <ShieldAlert size={18} color={COLORS.crimson} />
                <Text style={styles.errorBannerText}>
                  Demons &amp; Villagers requires {DAYLIGHT_MAFIA_MIN_PLAYERS}–
                  {DAYLIGHT_MAFIA_MAX_PLAYERS} players. Update your Friends Roster in the Hub.
                </Text>
              </View>
            )}
          </View>

          <Pressable
            disabled={!playerCountValid}
            onPress={handleStartGame}
            style={[styles.primaryBtn, !playerCountValid && styles.btnDisabled]}
          >
            <Text style={styles.primaryBtnText}>Start Character Review →</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const alivePlayers = getAlivePlayers(gameState);
  const reviewActor = getCurrentReviewPlayer(gameState);
  const currentVoter = getCurrentDayVoter(gameState);
  const stepIndex =
    gameState.phase === 'character_review'
      ? 0
      : gameState.phase === 'day_discussion'
      ? 1
      : gameState.phase === 'day_vote'
      ? 2
      : 3;

  const isGameOverAfterSunrise = Boolean(
    gameState.phase === 'day_morning' && checkMafiaWinCondition(gameState.playerStates)
  );

  return (
    <SafeAreaView style={styles.container}>
      <CinematicBackdrop mood="crimson" intensity="ambient" />
      <View style={styles.topBar}>
        <Pressable onPress={handleExit} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.text} />
          <Text style={styles.backText}>Exit</Text>
        </Pressable>
        <Text style={styles.topTitle}>
          Round {gameState.roundNumber} • {alivePlayers.length} Alive
        </Text>
        <View style={styles.topRightSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {gameState.phase !== 'game_over' && (
          <View style={styles.stepper}>
            {PHASE_STEPS.map((label, idx) => {
              const active = idx === stepIndex;
              const done = idx < stepIndex;
              return (
                <View
                  key={label}
                  style={[
                    styles.stepChip,
                    active && styles.stepChipActive,
                    done && styles.stepChipDone,
                  ]}
                >
                  <Text
                    style={[
                      styles.stepChipText,
                      active && { color: COLORS.text },
                      done && { color: COLORS.emerald },
                    ]}
                  >
                    {label}
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        {gameState.phase === 'character_review' && reviewActor && (
          <AnimatedFadeSlide key={`rev-${gameState.reviewIndex}`} style={styles.phaseContainer}>
            <Text style={styles.phaseLabel}>
              CHARACTER &amp; CLUE REVIEW • {gameState.reviewIndex + 1} OF {alivePlayers.length}
            </Text>
            <Text style={styles.phaseHeading}>Pass phone to {reviewActor.player.name}</Text>

            <SecretPeekCard
              playerName={reviewActor.player.name}
              accentColor={MAFIA_ROLES[reviewActor.role].accentColor}
              lockedSubtitle="Tap to reveal your secret role & clue."
              onPeekUnlock={() => setHasPeeked(true)}
            >
              <View style={styles.secretRoleBox}>
                <Text
                  style={[
                    styles.secretRoleTitle,
                    { color: MAFIA_ROLES[reviewActor.role].accentColor },
                  ]}
                >
                  {reviewActor.role}
                </Text>

                {reviewActor.role === 'Demon' ? (
                  <View style={styles.clueBoxMafia}>
                    <KeyRound size={20} color={COLORS.crimson} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.clueLabelMafia}>
                        DEMON ({gameState.currentDemon.name}) — BLUFF!
                      </Text>
                      <Text style={styles.clueCategoryText}>
                        Category Hint: {gameState.currentClue.category}
                      </Text>
                    </View>
                  </View>
                ) : (
                  <View style={styles.clueBoxTown}>
                    <KeyRound size={20} color={COLORS.gold} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.clueLabelTown}>
                        Clue: {gameState.currentClue.word}
                      </Text>
                      <Text style={styles.clueCategoryText}>
                        Category: {gameState.currentClue.category}
                      </Text>
                    </View>
                  </View>
                )}

                <Text style={styles.secretRoleDesc}>
                  {MAFIA_ROLES[reviewActor.role].nightPrompt}
                </Text>
              </View>
            </SecretPeekCard>

            <Pressable
              disabled={!hasPeeked}
              onPress={() => {
                triggerImpact(Haptics.ImpactFeedbackStyle.Light);
                setHasPeeked(false);
                setDiscussionSeconds(DISCUSSION_DURATION_SECONDS);
                setTimerRunning(true);
                setGameState((prev) => (prev ? advanceReviewTurn(prev) : prev));
              }}
              style={[styles.primaryBtn, !hasPeeked && styles.btnDisabled]}
            >
              <Text style={styles.primaryBtnText}>
                {gameState.reviewIndex + 1 >= alivePlayers.length
                  ? 'Hide & Finish Review →'
                  : 'Hide & Pass to Next →'}
              </Text>
            </Pressable>
          </AnimatedFadeSlide>
        )}

        {gameState.phase === 'demon_wait' && (
          <AnimatedFadeSlide key="demon-wait" style={styles.phaseContainer}>
            <Text style={styles.phaseLabel}>ALL ROLES REVIEWED</Text>
            <View style={styles.sunriseWaitCard}>
              <Moon size={52} color={COLORS.crimson} />
              <Text style={styles.announceTitle}>Place Phone in Center</Text>
              <Text style={styles.announceDesc}>
                Everyone knows their role &amp; secret clue. Tap below to reveal which Demon
                entered the village!
              </Text>
            </View>
            <Pressable
              onPress={() => {
                triggerNotification(Haptics.NotificationFeedbackType.Warning);
                setGameState((prev) => (prev ? triggerDemonReveal(prev) : prev));
              }}
              style={[styles.primaryBtn, { backgroundColor: COLORS.crimson }]}
            >
              <Text style={styles.primaryBtnText}>👹 Reveal Demon →</Text>
            </Pressable>
          </AnimatedFadeSlide>
        )}

        {gameState.phase === 'day_discussion' && (
          <AnimatedFadeSlide key={`disc-${gameState.roundNumber}`} style={styles.phaseContainer}>
            <Text style={styles.phaseLabel}>5-MINUTE VILLAGE DISCUSSION</Text>
            <View style={styles.timerCard}>
              <Clock size={32} color={discussionSeconds === 0 ? COLORS.crimson : COLORS.gold} />
              <Text
                style={[
                  styles.timerValue,
                  discussionSeconds === 0 && { color: COLORS.crimson },
                ]}
              >
                {Math.floor(discussionSeconds / 60)}:
                {String(discussionSeconds % 60).padStart(2, '0')}
              </Text>
              <Text style={styles.announceDesc}>
                {discussionSeconds === 0
                  ? 'Time is up! Start Pass & Vote.'
                  : `Discuss "${gameState.currentClue.category}" without saying the secret word!`}
              </Text>
              <View style={styles.timerActions}>
                <Pressable
                  onPress={() => setTimerRunning((r) => !r)}
                  style={styles.secondaryBtnSmall}
                >
                  <Text style={styles.secondaryBtnText}>
                    {timerRunning ? 'Pause' : 'Resume'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setDiscussionSeconds((s) => s + 60)}
                  style={styles.secondaryBtnSmall}
                >
                  <Text style={styles.secondaryBtnText}>+1:00</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Alive Players ({alivePlayers.length})</Text>
              <View style={styles.aliveWrap}>
                {alivePlayers.map((ps) => (
                  <View key={ps.player.id} style={styles.aliveChip}>
                    <Text style={styles.aliveChipText}>{ps.player.name}</Text>
                  </View>
                ))}
              </View>
            </View>

            {(() => {
              const healerPs = alivePlayers.find((ps) => ps.role === 'Healer');
              if (!healerPs) return null;
              return gameState.doctorRevealed ? (
                <View style={styles.doctorRevealBanner}>
                  <Shield size={18} color={COLORS.emerald} />
                  <Text style={styles.doctorRevealText}>
                    Revealed Healer: {healerPs.player.name}
                  </Text>
                </View>
              ) : (
                <Pressable
                  onPress={() => {
                    Alert.alert(
                      'Reveal Healer?',
                      'Only the Healer is allowed to reveal their identity.',
                      [
                        { text: 'Cancel', style: 'cancel' },
                        {
                          text: 'Reveal Healer',
                          onPress: () => {
                            triggerNotification(Haptics.NotificationFeedbackType.Success);
                            setGameState((prev) => (prev ? revealDoctor(prev) : prev));
                          },
                        },
                      ]
                    );
                  }}
                  style={styles.secondaryBtn}
                >
                  <Text style={styles.secondaryBtnText}>Healer Reveal (Optional)</Text>
                </Pressable>
              );
            })()}

            <Pressable
              onPress={() => {
                triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
                setVotePick(null);
                setActionPick(null);
                setGameState((prev) => (prev ? proceedToDayVote(prev) : prev));
              }}
              style={styles.primaryBtn}
            >
              <Vote size={18} color="#fff" />
              <Text style={styles.primaryBtnText}>Start Pass &amp; Vote →</Text>
            </Pressable>
          </AnimatedFadeSlide>
        )}

        {gameState.phase === 'day_vote' && currentVoter && (
          <AnimatedFadeSlide key={`vote-${gameState.dayVoteIndex}`} style={styles.phaseContainer}>
            <Text style={styles.phaseLabel}>
              PASS &amp; VOTE • {gameState.dayVoteIndex + 1} OF {alivePlayers.length}
            </Text>
            <Text style={styles.phaseHeading}>Pass phone to {currentVoter.player.name}</Text>

            <SecretPeekCard
              playerName={currentVoter.player.name}
              accentColor={MAFIA_ROLES[currentVoter.role].accentColor}
              lockedSubtitle="Tap to reveal your voting card. Keep screen away from others!"
            >
              <View style={styles.voteCardContent}>
                <Text style={[styles.voteSubtitle, { marginTop: 0 }]}>
                  {currentVoter.role === 'Demon' && 'Select 1 Vote and 1 Murder target'}
                  {currentVoter.role === 'Healer' && 'Select 1 Vote and 1 Save target'}
                  {currentVoter.role === 'Hunter' && 'Select your Vote (counts as 2 pts)'}
                  {currentVoter.role === 'Villager' && 'Select your Vote (1 pt)'}
                </Text>

                {alivePlayers.map((ps) => {
                  const isDemon = currentVoter.role === 'Demon';
                  const isHealer = currentVoter.role === 'Healer';
                  const canMurder = isDemon && ps.role !== 'Demon';
                  const voteSelected = votePick === ps.player.id;
                  const actionSelected = actionPick === ps.player.id;

                  return (
                    <View key={ps.player.id} style={styles.unifiedRow}>
                      <Text style={styles.unifiedName}>{ps.player.name}</Text>
                      <View style={styles.unifiedBtns}>
                        <Pressable
                          onPress={() => {
                            triggerImpact(Haptics.ImpactFeedbackStyle.Light);
                            setVotePick(ps.player.id);
                          }}
                          style={[
                            styles.inlineBtn,
                            voteSelected && styles.inlineBtnVoteActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.inlineBtnText,
                              voteSelected && { color: '#fff' },
                            ]}
                          >
                            Vote
                          </Text>
                        </Pressable>

                        {canMurder && (
                          <Pressable
                            onPress={() => {
                              triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
                              setActionPick(ps.player.id);
                            }}
                            style={[
                              styles.inlineBtn,
                              styles.inlineBtnMurder,
                              actionSelected && styles.inlineBtnMurderActive,
                            ]}
                          >
                            <Text style={[styles.inlineBtnText, { color: '#FCA5A5' }]}>
                              Murder
                            </Text>
                          </Pressable>
                        )}

                        {isHealer && (
                          <Pressable
                            onPress={() => {
                              triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
                              setActionPick(ps.player.id);
                            }}
                            style={[
                              styles.inlineBtn,
                              styles.inlineBtnSave,
                              actionSelected && styles.inlineBtnSaveActive,
                            ]}
                          >
                            <Text style={[styles.inlineBtnText, { color: '#6EE7B7' }]}>
                              Save
                            </Text>
                          </Pressable>
                        )}
                      </View>
                    </View>
                  );
                })}

                <Pressable
                  onPress={() => {
                    triggerImpact(Haptics.ImpactFeedbackStyle.Light);
                    setVotePick('skip');
                  }}
                  style={[
                    styles.secondaryBtn,
                    votePick === 'skip' && styles.inlineBtnVoteActive,
                  ]}
                >
                  <Text style={styles.secondaryBtnText}>Skip Vote</Text>
                </Pressable>

                {(() => {
                  const needsAction =
                    currentVoter.role === 'Demon' || currentVoter.role === 'Healer';
                  const ready = votePick !== null && (!needsAction || actionPick !== null);
                  return (
                    <Pressable
                      disabled={!ready}
                      onPress={() => {
                        if (!ready || !votePick) return;
                        triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
                        setGameState((prev) =>
                          prev
                            ? submitUnifiedTurn(prev, currentVoter.player.id, {
                                voteTargetId: votePick,
                                actionTargetId: actionPick ?? undefined,
                              })
                            : prev
                        );
                        setVotePick(null);
                        setActionPick(null);
                      }}
                      style={[styles.primaryBtn, !ready && styles.btnDisabled]}
                    >
                      <Text style={styles.primaryBtnText}>Done • Pass Phone →</Text>
                    </Pressable>
                  );
                })()}
              </View>
            </SecretPeekCard>
          </AnimatedFadeSlide>
        )}

        {gameState.phase === 'sunrise_wait' && (
          <AnimatedFadeSlide key={`wait-${gameState.roundNumber}`} style={styles.phaseContainer}>
            <Text style={styles.phaseLabel}>ALL VOTES CAST</Text>
            <View style={styles.sunriseWaitCard}>
              <Sunrise size={52} color={COLORS.gold} />
              <Text style={styles.announceTitle}>Ready for Sunrise</Text>
              <Text style={styles.announceDesc}>
                Everyone has completed their turn. Place the phone in the center and click Sunrise
                to reveal the results!
              </Text>
            </View>

            <Pressable
              onPress={() => {
                triggerNotification(Haptics.NotificationFeedbackType.Warning);
                setGameState((prev) => (prev ? triggerSunrise(prev) : prev));
              }}
              style={styles.sunriseBtn}
            >
              <Sun size={20} color="#0B0F19" />
              <Text style={styles.sunriseBtnText}>CLICK SUNRISE TO REVEAL RESULTS</Text>
            </Pressable>
          </AnimatedFadeSlide>
        )}

        {gameState.phase === 'game_over' && (
          <AnimatedFadeSlide style={styles.phaseContainer}>
            <View style={styles.announceCard}>
              <Trophy
                size={44}
                color={gameState.winner === 'villagers' ? COLORS.emerald : COLORS.crimson}
              />
              <Text style={styles.announceTitle}>
                {gameState.winner === 'villagers' ? 'Villagers Win!' : 'Demons Win!'}
              </Text>
              <View style={styles.mvpSyncedBadge}>
                <Sparkles size={14} color={COLORS.emerald} />
                <Text style={styles.mvpSyncedText}>Synced to Night MVP Leaderboard</Text>
              </View>
            </View>

            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Final Roles &amp; MVP Points</Text>
              {gameState.playerStates.map((ps) => {
                const roleMeta = MAFIA_ROLES[ps.role];
                const pts = gameState.finalMvpPoints[ps.player.id] ?? 0;
                return (
                  <View key={ps.player.id} style={styles.revealRow}>
                    <View>
                      <Text style={styles.revealName}>
                        {ps.player.name} {!ps.alive ? '(Eliminated)' : ''}
                      </Text>
                      <Text style={[styles.revealRole, { color: roleMeta.accentColor }]}>
                        {ps.role}
                      </Text>
                    </View>
                    <Text style={styles.totalPts}>+{pts} pts</Text>
                  </View>
                );
              })}
            </View>

            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Round-Wise Details</Text>
              <Text style={styles.historyClueText}>
                Secret Clue: {gameState.currentClue.word} ({gameState.currentClue.category})
              </Text>
              {gameState.roundHistory.map((h) => (
                <View key={h.roundNumber} style={styles.historyRow}>
                  <Text style={styles.historyRound}>Round {h.roundNumber}</Text>
                  <Text style={styles.historyDetail}>
                    Night: Demon targeted {findName(h.mafiaTargetId)} • Healer saved{' '}
                    {findName(h.doctorProtectId)} →{' '}
                    {h.wasSaved
                      ? 'Saved!'
                      : h.murderedPlayerId
                      ? `${findName(h.murderedPlayerId)} Murdered`
                      : 'Quiet'}
                  </Text>
                  <Text style={styles.historyDetail}>
                    Day Vote:{' '}
                    {h.votedOutPlayerId
                      ? `${findName(h.votedOutPlayerId)} Eliminated (${
                          h.voteCounts[h.votedOutPlayerId] ?? 0
                        } pts)`
                      : 'No elimination'}
                  </Text>
                </View>
              ))}
            </View>

            <Pressable
              onPress={() => {
                setHasSyncedMvp(false);
                setHasPeeked(false);
                setVotePick(null);
                setActionPick(null);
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
          </AnimatedFadeSlide>
        )}
      </ScrollView>

      <DemonArrivalModal
        visible={gameState.phase === 'demon_arrival'}
        demon={gameState.currentDemon}
        demonCount={alivePlayers.filter((ps) => ps.role === 'Demon').length}
        onStartDiscussion={() => {
          setDiscussionSeconds(DISCUSSION_DURATION_SECONDS);
          setTimerRunning(true);
          setGameState((prev) => (prev ? proceedToDiscussionFromArrival(prev) : prev));
        }}
      />

      <SunriseModal
        visible={gameState.phase === 'day_morning'}
        roundNumber={gameState.roundNumber}
        summary={gameState.lastRoundSummary}
        findName={findName}
        isGameOverAfter={isGameOverAfterSunrise}
        onContinue={() => {
          setDiscussionSeconds(DISCUSSION_DURATION_SECONDS);
          setTimerRunning(true);
          setGameState((prev) => (prev ? advanceAfterSunrise(prev) : prev));
        }}
      />
    </SafeAreaView>
  );
};

const DEMON_THEME = {
  bg: '#090408',
  surface: '#140A10',
  surfaceMuted: '#1E0E17',
  border: '#3D1C2C',
  primary: '#DC2626',
  primarySoft: 'rgba(220, 38, 38, 0.22)',
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DEMON_THEME.bg,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 28) + 14 : 0,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: DEMON_THEME.border,
  },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, paddingHorizontal: 8 },
  backText: { color: COLORS.text, fontSize: 15, fontWeight: '600' },
  topTitle: { color: COLORS.text, fontSize: 16, fontWeight: '700' },
  topRightSpacer: { width: 60 },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: SPACING.md,
    gap: SPACING.md,
    paddingBottom: 32,
  },
  stepper: { flexDirection: 'row', gap: 6 },
  stepChip: {
    flex: 1,
    backgroundColor: DEMON_THEME.surface,
    borderWidth: 1,
    borderColor: DEMON_THEME.border,
    borderRadius: RADIUS.sm,
    paddingVertical: 7,
    alignItems: 'center',
  },
  stepChipActive: { borderColor: DEMON_THEME.primary, backgroundColor: DEMON_THEME.primarySoft },
  stepChipDone: { borderColor: `${COLORS.emerald}66` },
  stepChipText: { color: COLORS.textMuted, fontSize: 10, fontWeight: '800' },
  heroCard: {
    backgroundColor: DEMON_THEME.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: DEMON_THEME.border,
    gap: SPACING.xs,
  },
  heroBadge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  heroBadgeText: { color: COLORS.crimson, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  heroTitle: { color: COLORS.text, fontSize: 26, fontWeight: '900' },
  heroSub: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 21 },
  sectionCard: {
    backgroundColor: DEMON_THEME.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: DEMON_THEME.border,
    gap: SPACING.sm,
  },
  sectionTitle: { color: COLORS.text, fontSize: 15, fontWeight: '800' },
  validBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.emeraldSoft,
    padding: SPACING.sm,
    borderRadius: RADIUS.sm,
  },
  validBannerText: { color: COLORS.emerald, fontSize: 13, fontWeight: '700', flex: 1 },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.crimsonSoft,
    padding: SPACING.sm,
    borderRadius: RADIUS.sm,
  },
  errorBannerText: { color: COLORS.crimson, fontSize: 13, fontWeight: '700', flex: 1 },
  rulesList: { gap: 5, paddingTop: 4 },
  ruleItem: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 19 },
  primaryBtn: {
    backgroundColor: DEMON_THEME.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 15,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  sunriseBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: RADIUS.md,
    paddingVertical: 17,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  sunriseBtnText: { color: '#0B0F19', fontSize: 15, fontWeight: '900', letterSpacing: 0.6 },
  secondaryBtn: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryBtnSmall: {
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  secondaryBtnText: { color: COLORS.text, fontSize: 14, fontWeight: '700' },
  btnDisabled: { opacity: 0.45 },
  phaseContainer: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    gap: SPACING.md,
  },
  phaseLabel: { color: COLORS.crimson, fontSize: 12, fontWeight: '800', letterSpacing: 1, textAlign: 'center' },
  phaseHeading: { color: COLORS.text, fontSize: 24, fontWeight: '900', textAlign: 'center' },
  voteSubtitle: { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center', marginTop: -6 },
  voteCardContent: { width: '100%', gap: SPACING.sm },
  secretRoleBox: { alignItems: 'center', gap: 8, width: '100%' },
  secretRoleTitle: { fontSize: 28, fontWeight: '900' },
  clueBoxTown: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.goldSoft,
    borderWidth: 1,
    borderColor: `${COLORS.gold}66`,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 14,
    width: '100%',
  },
  clueBoxMafia: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.crimsonSoft,
    borderWidth: 1,
    borderColor: `${COLORS.crimson}66`,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 14,
    width: '100%',
  },
  clueLabelTown: { color: '#FDE68A', fontSize: 24, fontWeight: '900', lineHeight: 30 },
  clueLabelMafia: { color: '#FCA5A5', fontSize: 20, fontWeight: '900', lineHeight: 26 },
  clueCategoryText: { color: COLORS.text, fontSize: 18, fontWeight: '800', lineHeight: 24 },
  secretRoleDesc: { color: COLORS.textSecondary, fontSize: 13, textAlign: 'center', lineHeight: 19 },
  unifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  unifiedName: { color: COLORS.text, fontSize: 15, fontWeight: '700', flex: 1 },
  unifiedBtns: { flexDirection: 'row', gap: 8 },
  inlineBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  inlineBtnVoteActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  inlineBtnMurder: { borderColor: `${COLORS.crimson}88` },
  inlineBtnMurderActive: { backgroundColor: COLORS.crimsonSoft, borderColor: COLORS.crimson },
  inlineBtnSave: { borderColor: `${COLORS.emerald}88` },
  inlineBtnSaveActive: { backgroundColor: COLORS.emeraldSoft, borderColor: COLORS.emerald },
  inlineBtnText: { color: COLORS.text, fontSize: 13, fontWeight: '800' },
  sunriseWaitCard: {
    width: '100%',
    minHeight: 360,
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: `${COLORS.gold}55`,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  announceCard: {
    width: '100%',
    minHeight: 360,
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  announceTitle: { color: COLORS.text, fontSize: 22, fontWeight: '800', textAlign: 'center' },
  announceDesc: { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center', lineHeight: 20 },
  timerCard: {
    width: '100%',
    minHeight: 300,
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  timerValue: { color: COLORS.gold, fontSize: 48, fontWeight: '900', fontVariant: ['tabular-nums'] },
  timerActions: { flexDirection: 'row', gap: 10, marginTop: 6 },
  aliveWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  aliveChip: {
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  aliveChipText: { color: COLORS.text, fontSize: 13, fontWeight: '600' },
  doctorRevealBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.emeraldSoft,
    borderWidth: 1,
    borderColor: COLORS.emerald,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  doctorRevealText: { color: COLORS.emerald, fontSize: 14, fontWeight: '700', flex: 1 },
  revealRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  revealName: { color: COLORS.text, fontSize: 15, fontWeight: '700' },
  revealRole: { fontSize: 12, fontWeight: '700' },
  totalPts: { color: COLORS.gold, fontSize: 15, fontWeight: '800' },
  historyClueText: { color: COLORS.gold, fontSize: 13, fontWeight: '700' },
  historyRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 3,
  },
  historyRound: { color: COLORS.text, fontSize: 14, fontWeight: '800' },
  historyDetail: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 18 },
  mvpSyncedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.emeraldSoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  mvpSyncedText: { color: COLORS.emerald, fontSize: 12, fontWeight: '700' },
});
