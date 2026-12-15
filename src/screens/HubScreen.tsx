import React, { useEffect, useState } from 'react';
import {
  Linking,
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
  Clock,
  Crown,
  Download,
  Gamepad2,
  Lock,
  Moon,
  Sparkles,
  Trophy,
  Users,
  X,
} from 'lucide-react-native';
import { useParty } from '../context/PartyContext';
import { GAME_REGISTRY } from '../games/registry';
import { GameCartridge } from '../types/party';
import { COLORS, RADIUS, SPACING } from '../theme/colors';
import { AnimatedFadeSlide } from '../components/AnimatedFadeSlide';
import { RosterSheet } from '../components/RosterSheet';
import { LeaderboardSheet } from '../components/LeaderboardSheet';
import { AppUpdateInfo, checkForAppUpdate } from '../utils/updateCheck';

interface HubScreenProps {
  onSelectGame: (game: GameCartridge) => void;
}

export const HubScreen: React.FC<HubScreenProps> = ({ onSelectGame }) => {
  const { players, gamesPlayed, applyQuickPreset, getSortedLeaderboard } = useParty();
  const [rosterOpen, setRosterOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [availableUpdate, setAvailableUpdate] = useState<AppUpdateInfo | null>(null);
  const [updateDismissed, setUpdateDismissed] = useState(false);

  useEffect(() => {
    let active = true;
    checkForAppUpdate().then((info) => {
      if (active && info) setAvailableUpdate(info);
    });
    return () => {
      active = false;
    };
  }, []);

  const standings = getSortedLeaderboard();
  const topLeader = standings[0];
  const hasMvpPoints = Boolean(topLeader && topLeader.entry.totalPoints > 0);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <Gamepad2 size={22} color="#fff" />
            </View>
            <View>
              <Text style={styles.title}>PARTY HUB</Text>
              <Text style={styles.subtitle}>1-PHONE • OFFLINE CREW</Text>
            </View>
          </View>
          <View style={styles.headerActions}>
            <Pressable onPress={() => setLeaderboardOpen(true)} style={styles.headerIconBtn}>
              <Trophy size={18} color={COLORS.gold} />
            </Pressable>
            <Pressable onPress={() => setRosterOpen(true)} style={styles.headerIconBtn}>
              <Users size={18} color={COLORS.primary} />
            </Pressable>
          </View>
        </View>

        <View style={styles.heroBlock}>
          <Text style={styles.eyebrow}>GAME NIGHT STARTS HERE</Text>
          <Text style={styles.heroHeading}>Make tonight{'\n'}legendary.</Text>
          <Text style={styles.heroSub}>
            Pass one phone, keep your secrets, and let the room debate. Zero Wi-Fi, zero sign-ups.
          </Text>
          <View style={styles.offlinePill}>
            <View style={styles.onlineDot} />
            <Text style={styles.offlineText}>100% OFFLINE PARTY MODE</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <Pressable onPress={() => setRosterOpen(true)} style={styles.statCard}>
            <Text style={styles.statLabel}>PLAYERS</Text>
            <Text style={styles.statValue}>{players.length}</Text>
          </Pressable>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>GAMES</Text>
            <Text style={styles.statValue}>{gamesPlayed}</Text>
          </View>
          <Pressable onPress={() => setLeaderboardOpen(true)} style={styles.statCard}>
            <Text style={styles.statLabel}>NIGHT MVP</Text>
            <Text style={styles.statValue} numberOfLines={1}>
              {hasMvpPoints ? topLeader.player.name : '—'}
            </Text>
          </Pressable>
        </View>

        {availableUpdate && !updateDismissed && (
          <View style={styles.updateBanner}>
            <View style={styles.updateHeader}>
              <View style={styles.updateTitleRow}>
                <Download size={16} color={COLORS.emerald} />
                <Text style={styles.updateTitle}>
                  Update Available • v{availableUpdate.version}
                </Text>
              </View>
              <Pressable
                onPress={() => setUpdateDismissed(true)}
                hitSlop={8}
                style={styles.updateDismissBtn}
              >
                <X size={16} color={COLORS.textSecondary} />
              </Pressable>
            </View>
            {availableUpdate.notes ? (
              <Text style={styles.updateNotes}>{availableUpdate.notes}</Text>
            ) : null}
            <Pressable
              onPress={() => {
                Linking.openURL(availableUpdate.apkUrl).catch(() => {});
              }}
              style={styles.updateDownloadBtn}
            >
              <Download size={15} color="#090D18" />
              <Text style={styles.updateDownloadText}>Download Latest APK</Text>
            </Pressable>
          </View>
        )}

        {players.length === 0 && (
          <View style={styles.onboardingCard}>
            <Text style={styles.onboardingTitle}>Assemble Your Squad</Text>
            <Text style={styles.onboardingSub}>
              Add 4–14 friends once and jump between every game in the hub.
            </Text>
            <View style={styles.onboardingActions}>
              <Pressable onPress={applyQuickPreset} style={styles.presetBtn}>
                <Sparkles size={16} color="#0B0F19" />
                <Text style={styles.presetBtnText}>Quick 6-Player Preset</Text>
              </Pressable>
              <Pressable onPress={() => setRosterOpen(true)} style={styles.manageBtn}>
                <Text style={styles.manageBtnText}>Add Manually</Text>
              </Pressable>
            </View>
          </View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Choose Your Game</Text>
          <Text style={styles.sectionMeta}>2 playable • 3 slots</Text>
        </View>

        <View style={styles.gamesGrid}>
          {GAME_REGISTRY.map((game, idx) => {
            const isPlayable = game.status === 'playable';
            const countFits =
              players.length >= game.minPlayers && players.length <= game.maxPlayers;
            const isWide = idx === GAME_REGISTRY.length - 1;

            return (
              <AnimatedFadeSlide
                key={game.id}
                delayMs={idx * 50}
                style={isWide ? styles.gridItemWide : styles.gridItemHalf}
              >
                <Pressable
                  disabled={!isPlayable}
                  onPress={() => onSelectGame(game)}
                  style={({ pressed }) => [
                    styles.gameCard,
                    isWide && styles.gameCardWide,
                    !isPlayable && styles.gameCardDisabled,
                    pressed && isPlayable && styles.gameCardPressed,
                  ]}
                >
                  <View style={styles.gameTopRow}>
                    <View
                      style={[
                        styles.gameIconBox,
                        {
                          backgroundColor: `${game.accentColor}22`,
                          borderColor: `${game.accentColor}55`,
                        },
                      ]}
                    >
                      {game.id === 'raja-rani' ? (
                        <Crown size={20} color={game.accentColor} />
                      ) : game.id === 'daylight-mafia' ? (
                        <Moon size={20} color={game.accentColor} />
                      ) : (
                        <Sparkles size={18} color={game.accentColor} />
                      )}
                    </View>
                    <View
                      style={[
                        styles.statusBadge,
                        {
                          backgroundColor: isPlayable
                            ? countFits
                              ? COLORS.emeraldSoft
                              : COLORS.goldSoft
                            : COLORS.surfaceMuted,
                        },
                      ]}
                    >
                      {!isPlayable && <Lock size={10} color={COLORS.textMuted} />}
                      <Text
                        style={[
                          styles.statusBadgeText,
                          {
                            color: isPlayable
                              ? countFits
                                ? COLORS.emerald
                                : COLORS.gold
                              : COLORS.textMuted,
                          },
                        ]}
                      >
                        {isPlayable ? (countFits ? 'READY' : 'PLAYABLE') : 'SOON'}
                      </Text>
                    </View>
                  </View>

                  <View>
                    <Text style={styles.gameTitle}>{game.title}</Text>
                    <Text style={styles.gameDesc} numberOfLines={2}>
                      {game.description}
                    </Text>
                  </View>

                  <View style={styles.gameFooter}>
                    <Text style={styles.metaText}>
                      {game.minPlayers}–{game.maxPlayers}P
                    </Text>
                    {isPlayable ? (
                      <View style={[styles.playPill, { backgroundColor: game.accentColor }]}>
                        <Text style={styles.playPillText}>PLAY ↗</Text>
                      </View>
                    ) : (
                      <View style={styles.soonPill}>
                        <Clock size={11} color={COLORS.textMuted} />
                      </View>
                    )}
                  </View>
                </Pressable>
              </AnimatedFadeSlide>
            );
          })}
        </View>
      </ScrollView>

      <RosterSheet visible={rosterOpen} onClose={() => setRosterOpen(false)} />
      <LeaderboardSheet visible={leaderboardOpen} onClose={() => setLeaderboardOpen(false)} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 28) + 14 : 0,
  },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: 40 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logoBadge: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: COLORS.text, fontSize: 17, fontWeight: '900', letterSpacing: 0.8 },
  subtitle: { color: COLORS.textSecondary, fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  headerActions: { flexDirection: 'row', gap: 8 },
  headerIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBlock: { paddingVertical: 6, gap: 6 },
  eyebrow: { color: COLORS.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1.4 },
  heroHeading: { color: COLORS.text, fontSize: 32, fontWeight: '900', lineHeight: 36 },
  heroSub: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 20 },
  offlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    marginTop: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.emeraldSoft,
    borderWidth: 1,
    borderColor: `${COLORS.emerald}55`,
  },
  onlineDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.emerald },
  offlineText: { color: COLORS.emerald, fontSize: 10, fontWeight: '800', letterSpacing: 0.6 },
  statsRow: { flexDirection: 'row', gap: 8 },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 12,
  },
  statLabel: { color: COLORS.textSecondary, fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  statValue: { color: COLORS.text, fontSize: 20, fontWeight: '900', marginTop: 3 },
  onboardingCard: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  onboardingTitle: { color: COLORS.text, fontSize: 16, fontWeight: '800' },
  onboardingSub: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 18 },
  onboardingActions: { flexDirection: 'row', gap: 10, marginTop: 2 },
  presetBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.gold,
    borderRadius: RADIUS.sm,
    paddingVertical: 12,
  },
  presetBtnText: { color: '#0B0F19', fontSize: 13, fontWeight: '800' },
  manageBtn: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  manageBtnText: { color: COLORS.text, fontSize: 13, fontWeight: '700' },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sectionTitle: { color: COLORS.text, fontSize: 17, fontWeight: '800' },
  sectionMeta: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
  gamesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gridItemHalf: { width: '48.4%' },
  gridItemWide: { width: '100%' },
  gameCard: {
    minHeight: 185,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    justifyContent: 'space-between',
    gap: 10,
  },
  gameCardWide: { minHeight: 140 },
  gameCardDisabled: { opacity: 0.65 },
  gameCardPressed: { borderColor: COLORS.borderLight, backgroundColor: COLORS.surfaceElevated },
  gameTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  gameIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  statusBadgeText: { fontSize: 10, fontWeight: '800' },
  gameTitle: { color: COLORS.text, fontSize: 16, fontWeight: '800', marginBottom: 4 },
  gameDesc: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 17 },
  gameFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  metaText: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '700' },
  playPill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 9 },
  playPillText: { color: '#090D18', fontSize: 11, fontWeight: '900' },
  soonPill: { padding: 4 },
  updateBanner: {
    backgroundColor: COLORS.emeraldSoft,
    borderWidth: 1,
    borderColor: `${COLORS.emerald}66`,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: 8,
  },
  updateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  updateTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  updateTitle: { color: COLORS.text, fontSize: 14, fontWeight: '800' },
  updateDismissBtn: { padding: 2 },
  updateNotes: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 17 },
  updateDownloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.emerald,
    borderRadius: RADIUS.sm,
    paddingVertical: 10,
    marginTop: 2,
  },
  updateDownloadText: { color: '#090D18', fontSize: 13, fontWeight: '800' },
});
