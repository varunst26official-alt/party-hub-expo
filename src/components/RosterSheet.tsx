import React, { useState } from 'react';
import {
  Modal,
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
import { ArrowDown, ArrowUp, Plus, Sparkles, Trash2, Users, X } from 'lucide-react-native';
import { useParty } from '../context/PartyContext';
import { COLORS, RADIUS, SPACING } from '../theme/colors';

interface RosterSheetProps {
  visible: boolean;
  onClose: () => void;
}

export const RosterSheet: React.FC<RosterSheetProps> = ({ visible, onClose }) => {
  const { players, addPlayer, removePlayer, movePlayer, applyQuickPreset, clearRoster } =
    useParty();
  const [nameInput, setNameInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAdd = () => {
    const res = addPlayer(nameInput);
    if (res.ok) {
      setNameInput('');
      setErrorMsg(null);
    } else {
      setErrorMsg(res.error ?? 'Could not add player.');
    }
  };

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
            <Users size={20} color={COLORS.primary} />
            <Text style={styles.headerTitle}>Friends Roster ({players.length}/14)</Text>
          </View>
          <Pressable onPress={onClose} style={styles.closeBtn}>
            <X size={20} color={COLORS.text} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.addRow}>
            <TextInput
              value={nameInput}
              onChangeText={(t) => {
                setNameInput(t);
                if (errorMsg) setErrorMsg(null);
              }}
              onSubmitEditing={handleAdd}
              placeholder="Add friend's name..."
              placeholderTextColor={COLORS.textMuted}
              style={styles.input}
              returnKeyType="done"
            />
            <Pressable onPress={handleAdd} style={styles.addBtn}>
              <Plus size={20} color="#fff" />
            </Pressable>
          </View>

          {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}

          <View style={styles.quickActions}>
            <Pressable onPress={applyQuickPreset} style={styles.presetBtn}>
              <Sparkles size={16} color={COLORS.gold} />
              <Text style={styles.presetBtnText}>Quick 6-Player Preset</Text>
            </Pressable>
            {players.length > 0 && (
              <Pressable onPress={clearRoster} style={styles.clearBtn}>
                <Text style={styles.clearBtnText}>Clear All</Text>
              </Pressable>
            )}
          </View>

          {players.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>No players yet</Text>
              <Text style={styles.emptySub}>
                Add 4–14 friends above or tap &ldquo;Quick 6-Player Preset&rdquo; to jump right in.
              </Text>
            </View>
          ) : (
            <View style={styles.list}>
              {players.map((player, idx) => (
                <View key={player.id} style={styles.playerRow}>
                  <View style={styles.playerInfo}>
                    <View style={styles.indexBadge}>
                      <Text style={styles.indexText}>{idx + 1}</Text>
                    </View>
                    <Text style={styles.playerName}>{player.name}</Text>
                  </View>

                  <View style={styles.rowActions}>
                    <Pressable
                      disabled={idx === 0}
                      onPress={() => movePlayer(player.id, 'up')}
                      style={[styles.iconBtn, idx === 0 && styles.iconBtnDisabled]}
                    >
                      <ArrowUp size={16} color={COLORS.textSecondary} />
                    </Pressable>
                    <Pressable
                      disabled={idx === players.length - 1}
                      onPress={() => movePlayer(player.id, 'down')}
                      style={[
                        styles.iconBtn,
                        idx === players.length - 1 && styles.iconBtnDisabled,
                      ]}
                    >
                      <ArrowDown size={16} color={COLORS.textSecondary} />
                    </Pressable>
                    <Pressable
                      onPress={() => removePlayer(player.id)}
                      style={styles.iconBtn}
                    >
                      <Trash2 size={16} color={COLORS.crimson} />
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>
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
  addRow: {
    flexDirection: 'row',
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: COLORS.text,
    fontSize: 15,
  },
  addBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    width: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    color: COLORS.crimson,
    fontSize: 13,
    fontWeight: '600',
  },
  quickActions: {
    flexDirection: 'row',
    gap: 10,
  },
  presetBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.goldSoft,
    borderWidth: 1,
    borderColor: `${COLORS.gold}55`,
    borderRadius: RADIUS.sm,
    paddingVertical: 10,
  },
  presetBtnText: {
    color: COLORS.gold,
    fontSize: 13,
    fontWeight: '700',
  },
  clearBtn: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  clearBtnText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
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
    lineHeight: 19,
  },
  list: {
    gap: 8,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  playerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  indexBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indexText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  playerName: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  rowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBtn: {
    padding: 7,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceMuted,
  },
  iconBtnDisabled: {
    opacity: 0.3,
  },
});
