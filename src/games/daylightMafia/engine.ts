import { Player } from '../../types/party';
import { shuffleArray } from '../rajaRani/engine';
import { DemonLore, pickNextDemon } from './demons';

export type MafiaRole = 'Demon' | 'Healer' | 'Hunter' | 'Villager';

export type MafiaAlignment = 'demons' | 'villagers';

export interface SecretClue {
  word: string;
  category: string;
}

// 65+ unique clues so clues do not repeat for 60+ games/days
export const SECRET_CLUE_DECK: SecretClue[] = [
  { word: 'Hospital', category: 'Public Place' },
  { word: 'Airport', category: 'Transport Hub' },
  { word: 'Library', category: 'Public Place' },
  { word: 'Beach', category: 'Nature & Travel' },
  { word: 'Train Station', category: 'Transport Hub' },
  { word: 'Wedding Hall', category: 'Celebration' },
  { word: 'Coffee Shop', category: 'Food & Drink' },
  { word: 'Biryani', category: 'Food & Drink' },
  { word: 'Cricket Stadium', category: 'Sports Venue' },
  { word: 'Movie Theater', category: 'Entertainment' },
  { word: 'Amusement Park', category: 'Entertainment' },
  { word: 'Gym', category: 'Fitness' },
  { word: 'Supermarket', category: 'Shopping' },
  { word: 'Subway', category: 'Transport Hub' },
  { word: 'Hill Station', category: 'Nature & Travel' },
  { word: 'Ice Cream Parlor', category: 'Food & Drink' },
  { word: 'Police Station', category: 'Public Service' },
  { word: 'Music Concert', category: 'Entertainment' },
  { word: 'Museum', category: 'Culture' },
  { word: 'University Campus', category: 'Education' },
  { word: 'Bakery', category: 'Food & Drink' },
  { word: 'Botanical Garden', category: 'Nature & Travel' },
  { word: 'Bus Terminal', category: 'Transport Hub' },
  { word: 'Bookstore', category: 'Shopping' },
  { word: 'Camping Site', category: 'Nature & Travel' },
  { word: 'Art Gallery', category: 'Culture' },
  { word: 'Aquarium', category: 'Entertainment' },
  { word: 'Bowling Alley', category: 'Entertainment' },
  { word: 'Fire Station', category: 'Public Service' },
  { word: 'Post Office', category: 'Public Service' },
  { word: 'Pharmacy', category: 'Health & Shopping' },
  { word: 'Hotel Lobby', category: 'Hospitality' },
  { word: 'Tea Stall', category: 'Food & Drink' },
  { word: 'Street Market', category: 'Shopping' },
  { word: 'Rooftop Cafe', category: 'Food & Drink' },
  { word: 'Swimming Pool', category: 'Sports Venue' },
  { word: 'Science Lab', category: 'Education' },
  { word: 'Courtroom', category: 'Public Service' },
  { word: 'Radio Station', category: 'Media' },
  { word: 'Zoo', category: 'Nature & Travel' },
  { word: 'Waterfalls', category: 'Nature & Travel' },
  { word: 'Ferry Pier', category: 'Transport Hub' },
  { word: 'Arcade', category: 'Entertainment' },
  { word: 'Pizza Place', category: 'Food & Drink' },
  { word: 'Flower Market', category: 'Shopping' },
  { word: 'Barber Shop', category: 'Daily Life' },
  { word: 'Tailor Shop', category: 'Daily Life' },
  { word: 'Clock Tower', category: 'Landmark' },
  { word: 'Lighthouse', category: 'Landmark' },
  { word: 'Planetarium', category: 'Science & Culture' },
  { word: 'Skating Rink', category: 'Sports Venue' },
  { word: 'Badminton Court', category: 'Sports Venue' },
  { word: 'Temple Festival', category: 'Celebration' },
  { word: 'Birthday Party', category: 'Celebration' },
  { word: 'Night Train', category: 'Transport Hub' },
  { word: 'Petrol Bunk', category: 'Daily Life' },
  { word: 'ATM Booth', category: 'Daily Life' },
  { word: 'Laundry Shop', category: 'Daily Life' },
  { word: 'Dentist Clinic', category: 'Health & Shopping' },
  { word: 'Resort', category: 'Hospitality' },
  { word: 'Food Truck', category: 'Food & Drink' },
  { word: 'Escape Room', category: 'Entertainment' },
  { word: 'Karaoke Lounge', category: 'Entertainment' },
  { word: 'Observatory', category: 'Science & Culture' },
  { word: 'Harbor', category: 'Transport Hub' },
];

export const DISCUSSION_DURATION_SECONDS = 300; // 5 minutes

export function getVoteWeight(role: MafiaRole): number {
  return role === 'Hunter' ? 2 : 1;
}

export interface MafiaRoleInfo {
  role: MafiaRole;
  alignment: MafiaAlignment;
  accentColor: string;
  nightPrompt: string;
}

export const MAFIA_ROLES: Record<MafiaRole, MafiaRoleInfo> = {
  Demon: {
    role: 'Demon',
    alignment: 'demons',
    accentColor: '#EF4444',
    nightPrompt: 'You only know the Clue Category — bluff in the 5-min discussion!',
  },
  Healer: {
    role: 'Healer',
    alignment: 'villagers',
    accentColor: '#10B981',
    nightPrompt: 'Use the Secret Clue to spot the Demon, and Save 1 player during Vote & Act.',
  },
  Hunter: {
    role: 'Hunter',
    alignment: 'villagers',
    accentColor: '#06B6D4',
    nightPrompt: 'Your Day Vote holds 2 Points! Use the Secret Clue to catch the Demon.',
  },
  Villager: {
    role: 'Villager',
    alignment: 'villagers',
    accentColor: '#F59E0B',
    nightPrompt: 'Remember the Secret Clue and vote out the Demon!',
  },
};

export const DAYLIGHT_MAFIA_MIN_PLAYERS = 5;
export const DAYLIGHT_MAFIA_MAX_PLAYERS = 14;

export function getMafiaRoleDistribution(count: number): {
  mafia: number;
  doctor: number;
  detective: number;
  villager: number;
} {
  if (count < DAYLIGHT_MAFIA_MIN_PLAYERS || count > DAYLIGHT_MAFIA_MAX_PLAYERS) {
    throw new Error(
      `Daylight Mafia requires ${DAYLIGHT_MAFIA_MIN_PLAYERS}–${DAYLIGHT_MAFIA_MAX_PLAYERS} players (got ${count}).`
    );
  }

  let mafia = 1;
  if (count >= 7 && count <= 9) mafia = 2;
  else if (count >= 10 && count <= 12) mafia = 3;
  else if (count >= 13) mafia = 4;

  const doctor = 1;
  const detective = 1;
  const villager = count - mafia - doctor - detective;

  return { mafia, doctor, detective, villager };
}

export function getRolesListForMafia(count: number): MafiaRole[] {
  const dist = getMafiaRoleDistribution(count);
  return [
    ...Array<MafiaRole>(dist.mafia).fill('Demon'),
    ...Array<MafiaRole>(dist.doctor).fill('Healer'),
    ...Array<MafiaRole>(dist.detective).fill('Hunter'),
    ...Array<MafiaRole>(dist.villager).fill('Villager'),
  ];
}

export type DaylightMafiaPhase =
  | 'character_review'
  | 'demon_wait'
  | 'demon_arrival'
  | 'day_discussion'
  | 'day_vote'
  | 'sunrise_wait'
  | 'day_morning'
  | 'game_over';

export interface MafiaPlayerState {
  player: Player;
  role: MafiaRole;
  alive: boolean;
}

export interface MafiaRoundHistoryEntry {
  roundNumber: number;
  mafiaTargetId: string | null;
  doctorProtectId: string | null;
  murderedPlayerId: string | null;
  wasSaved: boolean;
  votedOutPlayerId: string | null;
  voteCounts: Record<string, number>;
}

export interface DaylightMafiaState {
  playerStates: MafiaPlayerState[];
  roundNumber: number;
  phase: DaylightMafiaPhase;
  currentClue: SecretClue;
  currentDemon: DemonLore;
  reviewIndex: number;
  dayVoteIndex: number;
  dayVotes: Record<string, string>; // voterId -> targetId | 'skip'
  mafiaVotes: Record<string, string>; // mafiaId -> targetId
  doctorProtectId: string | null;
  doctorRevealed: boolean;
  lastRoundSummary: MafiaRoundHistoryEntry | null;
  roundHistory: MafiaRoundHistoryEntry[];
  winner: MafiaAlignment | null;
  bonusPoints: Record<string, number>;
  finalMvpPoints: Record<string, number>;
}

export function pickNextClue(
  usedWords: string[],
  rng: () => number = Math.random
): SecretClue {
  const available = SECRET_CLUE_DECK.filter((c) => !usedWords.includes(c.word));
  const pool = available.length > 0 ? available : SECRET_CLUE_DECK;
  const idx = Math.floor(rng() * pool.length);
  return pool[idx] ?? SECRET_CLUE_DECK[0];
}

export function createDaylightMafiaGame(
  players: Player[],
  usedClueWords: string[] = [],
  usedDemonNames: string[] = [],
  rng: () => number = Math.random
): DaylightMafiaState {
  if (players.length < DAYLIGHT_MAFIA_MIN_PLAYERS || players.length > DAYLIGHT_MAFIA_MAX_PLAYERS) {
    throw new Error(
      `Daylight Demons requires ${DAYLIGHT_MAFIA_MIN_PLAYERS}–${DAYLIGHT_MAFIA_MAX_PLAYERS} players.`
    );
  }

  // Randomize roles order across players every match
  const roles = shuffleArray(getRolesListForMafia(players.length), rng);
  const playerStates: MafiaPlayerState[] = players.map((player, idx) => ({
    player,
    role: roles[idx],
    alive: true,
  }));

  const bonusPoints: Record<string, number> = {};
  for (const p of players) {
    bonusPoints[p.id] = 0;
  }

  const clue = pickNextClue(usedClueWords, rng);
  const demon = pickNextDemon(usedDemonNames, rng);

  return {
    playerStates,
    roundNumber: 1,
    phase: 'character_review',
    currentClue: clue,
    currentDemon: demon,
    reviewIndex: 0,
    dayVoteIndex: 0,
    dayVotes: {},
    mafiaVotes: {},
    doctorProtectId: null,
    doctorRevealed: false,
    lastRoundSummary: null,
    roundHistory: [],
    winner: null,
    bonusPoints,
    finalMvpPoints: {},
  };
}

export function getAlivePlayers(state: DaylightMafiaState): MafiaPlayerState[] {
  return state.playerStates.filter((ps) => ps.alive);
}

export function getCurrentReviewPlayer(state: DaylightMafiaState): MafiaPlayerState | null {
  if (state.phase !== 'character_review') return null;
  const alive = getAlivePlayers(state);
  return alive[state.reviewIndex] ?? null;
}

export function getCurrentDayVoter(state: DaylightMafiaState): MafiaPlayerState | null {
  if (state.phase !== 'day_vote') return null;
  const alive = getAlivePlayers(state);
  return alive[state.dayVoteIndex] ?? null;
}

export function advanceReviewTurn(state: DaylightMafiaState): DaylightMafiaState {
  if (state.phase !== 'character_review') return state;
  const alive = getAlivePlayers(state);
  const nextIndex = state.reviewIndex + 1;
  if (nextIndex >= alive.length) {
    return {
      ...state,
      phase: 'demon_wait',
    };
  }
  return {
    ...state,
    reviewIndex: nextIndex,
  };
}

export function triggerDemonReveal(state: DaylightMafiaState): DaylightMafiaState {
  if (state.phase !== 'demon_wait') return state;
  return {
    ...state,
    phase: 'demon_arrival',
  };
}

export function proceedToDiscussionFromArrival(state: DaylightMafiaState): DaylightMafiaState {
  if (state.phase !== 'demon_arrival') return state;
  return {
    ...state,
    phase: 'day_discussion',
  };
}

export function revealDoctor(state: DaylightMafiaState): DaylightMafiaState {
  const healerAlive = state.playerStates.some((ps) => ps.role === 'Healer' && ps.alive);
  if (!healerAlive) return state;
  return {
    ...state,
    doctorRevealed: true,
  };
}

export function proceedToDayVote(state: DaylightMafiaState): DaylightMafiaState {
  if (state.phase !== 'day_discussion') return state;
  return {
    ...state,
    phase: 'day_vote',
    dayVoteIndex: 0,
    dayVotes: {},
    mafiaVotes: {},
    doctorProtectId: null,
  };
}

export interface UnifiedTurnSubmission {
  voteTargetId: string | 'skip';
  actionTargetId?: string; // Mafia: murder target, Doctor: save target
}

export function submitUnifiedTurn(
  state: DaylightMafiaState,
  actorId: string,
  submission: UnifiedTurnSubmission
): DaylightMafiaState {
  if (state.phase !== 'day_vote') {
    throw new Error('Unified turns can only be submitted during day_vote.');
  }
  const alive = getAlivePlayers(state);
  const actor = alive.find((ps) => ps.player.id === actorId);
  if (!actor) {
    throw new Error('Actor must be an alive player.');
  }

  if (submission.voteTargetId !== 'skip') {
    const validVote = alive.some((ps) => ps.player.id === submission.voteTargetId);
    if (!validVote) {
      throw new Error('Vote target must be an alive player.');
    }
  }

  const nextDayVotes = {
    ...state.dayVotes,
    [actorId]: submission.voteTargetId,
  };

  const nextMafiaVotes = { ...state.mafiaVotes };
  let nextDoctorProtect = state.doctorProtectId;

  if (actor.role === 'Demon') {
    if (!submission.actionTargetId) {
      throw new Error('Demon must select a murder target.');
    }
    const target = alive.find((ps) => ps.player.id === submission.actionTargetId);
    if (!target || target.role === 'Demon') {
      throw new Error('Demon must target an alive non-Demon player.');
    }
    nextMafiaVotes[actorId] = submission.actionTargetId;
  } else if (actor.role === 'Healer') {
    if (!submission.actionTargetId) {
      throw new Error('Healer must select a player to save.');
    }
    const target = alive.find((ps) => ps.player.id === submission.actionTargetId);
    if (!target) {
      throw new Error('Healer must protect an alive player.');
    }
    nextDoctorProtect = submission.actionTargetId;
  }

  const nextIndex = state.dayVoteIndex + 1;
  if (nextIndex < alive.length) {
    return {
      ...state,
      dayVotes: nextDayVotes,
      mafiaVotes: nextMafiaVotes,
      doctorProtectId: nextDoctorProtect,
      dayVoteIndex: nextIndex,
    };
  }

  return {
    ...state,
    dayVotes: nextDayVotes,
    mafiaVotes: nextMafiaVotes,
    doctorProtectId: nextDoctorProtect,
    phase: 'sunrise_wait',
  };
}

function pickMafiaTarget(
  mafiaVotes: Record<string, string>,
  playerStates: MafiaPlayerState[]
): string | null {
  const counts: Record<string, number> = {};
  for (const targetId of Object.values(mafiaVotes)) {
    counts[targetId] = (counts[targetId] ?? 0) + 1;
  }
  let bestTarget: string | null = null;
  let bestCount = 0;
  for (const ps of playerStates) {
    const c = counts[ps.player.id] ?? 0;
    if (c > bestCount) {
      bestCount = c;
      bestTarget = ps.player.id;
    }
  }
  return bestTarget;
}

export function checkMafiaWinCondition(
  playerStates: MafiaPlayerState[]
): MafiaAlignment | null {
  const alive = playerStates.filter((ps) => ps.alive);
  const aliveDemons = alive.filter((ps) => ps.role === 'Demon').length;
  const aliveVillagersSide = alive.length - aliveDemons;

  if (aliveDemons === 0) return 'villagers';
  if (aliveDemons >= aliveVillagersSide) return 'demons';
  return null;
}

function computeFinalMvpPoints(
  playerStates: MafiaPlayerState[],
  winner: MafiaAlignment,
  bonusPoints: Record<string, number>
): Record<string, number> {
  const result: Record<string, number> = {};
  for (const ps of playerStates) {
    const isWinner = MAFIA_ROLES[ps.role].alignment === winner;
    const winPts = isWinner ? 500 : 100;
    const survivalBonus = isWinner && ps.alive ? 200 : 0;
    const extra = bonusPoints[ps.player.id] ?? 0;
    result[ps.player.id] = winPts + survivalBonus + extra;
  }
  return result;
}

export function triggerSunrise(state: DaylightMafiaState): DaylightMafiaState {
  if (state.phase !== 'sunrise_wait') return state;

  const alive = getAlivePlayers(state);

  // 1. Resolve Mafia Murder vs Doctor Save
  const mafiaTargetId = pickMafiaTarget(state.mafiaVotes, state.playerStates);
  const wasSaved = Boolean(mafiaTargetId && mafiaTargetId === state.doctorProtectId);
  const murderedPlayerId = wasSaved ? null : mafiaTargetId;

  const bonusPoints = { ...state.bonusPoints };
  if (wasSaved) {
    const healer = state.playerStates.find((ps) => ps.role === 'Healer' && ps.alive);
    if (healer) {
      bonusPoints[healer.player.id] = (bonusPoints[healer.player.id] ?? 0) + 150;
    }
  }

  // 2. Resolve Weighted Day Vote (Detective = 2 pts, others = 1 pt)
  const voteCounts: Record<string, number> = {};
  for (const [vId, choice] of Object.entries(state.dayVotes)) {
    if (choice !== 'skip') {
      const voterState = alive.find((ps) => ps.player.id === vId);
      const weight = voterState ? getVoteWeight(voterState.role) : 1;
      voteCounts[choice] = (voteCounts[choice] ?? 0) + weight;
    }
  }

  let topTargetId: string | null = null;
  let topCount = 0;
  let isTie = false;
  for (const [targetId, count] of Object.entries(voteCounts)) {
    if (count > topCount) {
      topCount = count;
      topTargetId = targetId;
      isTie = false;
    } else if (count === topCount && count > 0) {
      isTie = true;
    }
  }
  const votedOutPlayerId = !isTie && topCount > 0 ? topTargetId : null;

  const nextPlayerStates = state.playerStates.map((ps) => {
    if (ps.player.id === murderedPlayerId || ps.player.id === votedOutPlayerId) {
      return { ...ps, alive: false };
    }
    return ps;
  });

  const summary: MafiaRoundHistoryEntry = {
    roundNumber: state.roundNumber,
    mafiaTargetId,
    doctorProtectId: state.doctorProtectId,
    murderedPlayerId,
    wasSaved,
    votedOutPlayerId,
    voteCounts,
  };

  return {
    ...state,
    playerStates: nextPlayerStates,
    bonusPoints,
    lastRoundSummary: summary,
    roundHistory: [...state.roundHistory, summary],
    phase: 'day_morning',
  };
}

export function advanceAfterSunrise(state: DaylightMafiaState): DaylightMafiaState {
  if (state.phase !== 'day_morning') return state;

  const winner = checkMafiaWinCondition(state.playerStates);
  if (winner) {
    return {
      ...state,
      winner,
      finalMvpPoints: computeFinalMvpPoints(state.playerStates, winner, state.bonusPoints),
      phase: 'game_over',
    };
  }

  // Round 2+: Nothing changes, go straight to Discussion again!
  return {
    ...state,
    roundNumber: state.roundNumber + 1,
    phase: 'day_discussion',
    dayVoteIndex: 0,
    dayVotes: {},
    mafiaVotes: {},
    doctorProtectId: null,
  };
}
