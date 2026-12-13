import React from 'react';
import {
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
import { RotateCcw, Trophy, X } from 'lucide-react-native';
import { useParty } from '../context/PartyContext';
import { COLORS, RADIUS, SPACING } from '../theme/colors';

interface LeaderboardSheetProps {
  visible: boolean;
  onClose: () => void;
}

export const LeaderboardSheet: React.FC<LeaderboardSheetProps> = ({ visible, onClose }) => {
  const { getSortedLeaderboard, resetLeaderboard } = useParty();
  const standings = getSortedLeaderboard();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerTitleRow}>
            <Trophy size={20} color={COLORS.gold} />
            <Text style={styles.headerTitle}>Night MVP Leaderboard</Text>
          </View>
          <Pressable onPress={onClose} style={styles.closeBtn}>
            <X size={20} color={COLORS.text} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.subtitle}>
            Cumulative points tracked across all rounds and games played tonight.
          </Text>

          {standings.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>No Players in Roster</Text>
              <Text style={styles.emptySub}>
                Add friends to your roster and finish a game to crown tonight&apos;s MVP.
              </Text>
            </View>
          ) : (
            <View style={styles.list}>
              {standings.map(({ player, entry }, idx) => {
                const isLeader = idx === 0 && entry.totalPoints > 0;
                return (
                  <View
                    key={player.id}
                    style={[styles.row, isLeader && styles.leaderRow]}
                  >
                    <View style={styles.left}>
                      <View style={[styles.rankBadge, isLeader && styles.rankBadgeLeader]}>
                        <Text style={[styles.rankText, isLeader && styles.rankTextLeader]}>
                          #{idx + 1}
                        </Text>
                      </View>
                      <View>
                        <Text style={styles.playerName}>{player.name}</Text>
                        <Text style={styles.gamesText}>
                          {entry.gamesPlayed} {entry.gamesPlayed === 1 ? 'game' : 'games'} played
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.pointsText}>{entry.totalPoints} pts</Text>
                  </View>
                );
              })}
            </View>
          )}

          {standings.length > 0 && (
            <Pressable onPress={resetLeaderboard} style={styles.resetBtn}>
              <RotateCcw size={16} color={COLORS.textSecondary} />
              <Text style={styles.resetBtnText}>Reset Night MVP Scores</Text>
            </Pressable>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 28) + 14 : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '800',
  },
  closeBtn: {
    padding: 6,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surface,
  },
  content: {
    padding: SPACING.md,
    gap: SPACING.md,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  emptyBox: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
  },
  emptySub: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: 'center',
  },
  list: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 12,
  },
  leaderRow: {
    borderColor: COLORS.gold,
    backgroundColor: COLORS.goldSoft,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  rankBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankBadgeLeader: {
    backgroundColor: COLORS.gold,
  },
  rankText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '800',
  },
  rankTextLeader: {
    color: '#0B0F19',
  },
  playerName: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  gamesText: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  pointsText: {
    color: COLORS.gold,
    fontSize: 16,
    fontWeight: '800',
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    marginTop: 8,
  },
  resetBtnText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
});
