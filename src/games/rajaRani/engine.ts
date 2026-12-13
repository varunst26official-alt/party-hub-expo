import { Player } from '../../types/party';

export type RajaRaniRole =
  | 'Raja'
  | 'Rani'
  | 'Senathipathi'
  | 'Vaidyar'
  | 'Police'
  | 'Prajai'
  | 'Thirudan';

export interface RoleMetadata {
  role: RajaRaniRole;
  displayName: string;
  tamilSubtitle: string;
  basePoints: number;
  accentColor: string;
  description: string;
}

export const RAJA_RANI_ROLES: Record<RajaRaniRole, RoleMetadata> = {
  Raja: {
    role: 'Raja',
    displayName: 'Raja',
    tamilSubtitle: 'The King',
    basePoints: 1000,
    accentColor: '#F59E0B',
    description: 'Commands the court. Announces yourself and calls upon the Police!',
  },
  Rani: {
    role: 'Rani',
    displayName: 'Rani',
    tamilSubtitle: 'The Queen',
    basePoints: 800,
    accentColor: '#EC4899',
    description: 'Royal consort. Hold your poker face until the court reveals.',
  },
  Senathipathi: {
    role: 'Senathipathi',
    displayName: 'Senathipathi',
    tamilSubtitle: 'Commander',
    basePoints: 700,
    accentColor: '#8B5CF6',
    description: 'Protects the realm. Stay sharp during Police interrogation.',
  },
  Vaidyar: {
    role: 'Vaidyar',
    displayName: 'Vaidyar',
    tamilSubtitle: 'Royal Physician',
    basePoints: 600,
    accentColor: '#10B981',
    description: 'Healer of the court. Keep calm and avoid suspicion.',
  },
  Police: {
    role: 'Police',
    displayName: 'Police / Mantri',
    tamilSubtitle: 'Chief Investigator',
    basePoints: 500,
    accentColor: '#3B82F6',
    description: 'Must identify the Thirudan! Wrong guess = Thief steals your 500 pts.',
  },
  Prajai: {
    role: 'Prajai',
    displayName: 'Prajai',
    tamilSubtitle: 'Citizen',
    basePoints: 300,
    accentColor: '#06B6D4',
    description: 'Loyal citizen. Convince the Police you are innocent!',
  },
  Thirudan: {
    role: 'Thirudan',
    displayName: 'Thirudan',
    tamilSubtitle: 'The Thief',
    basePoints: 0,
    accentColor: '#EF4444',
    description: 'Blend in! If the Police guesses wrong, you steal their 500 pts.',
  },
};

export const RAJA_RANI_MIN_PLAYERS = 4;
export const RAJA_RANI_MAX_PLAYERS = 10;

export function getRolesForPlayerCount(count: number): RajaRaniRole[] {
  if (count < RAJA_RANI_MIN_PLAYERS || count > RAJA_RANI_MAX_PLAYERS) {
    throw new Error(
      `Raja Rani requires ${RAJA_RANI_MIN_PLAYERS}–${RAJA_RANI_MAX_PLAYERS} players (got ${count}).`
    );
  }

  switch (count) {
    case 4:
      return ['Raja', 'Rani', 'Police', 'Thirudan'];
    case 5:
      return ['Raja', 'Rani', 'Police', 'Prajai', 'Thirudan'];
    case 6:
      return ['Raja', 'Rani', 'Senathipathi', 'Police', 'Prajai', 'Thirudan'];
    case 7:
      return ['Raja', 'Rani', 'Senathipathi', 'Police', 'Prajai', 'Thirudan', 'Thirudan'];
    case 8:
      return ['Raja', 'Rani', 'Senathipathi', 'Vaidyar', 'Police', 'Prajai', 'Thirudan', 'Thirudan'];
    case 9:
      return [
        'Raja',
        'Rani',
        'Senathipathi',
        'Vaidyar',
        'Police',
        'Prajai',
        'Prajai',
        'Thirudan',
        'Thirudan',
      ];
    case 10:
      return [
        'Raja',
        'Rani',
        'Senathipathi',
        'Vaidyar',
        'Police',
        'Prajai',
        'Prajai',
        'Prajai',
        'Thirudan',
        'Thirudan',
      ];
    default:
      throw new Error(`Unsupported player count: ${count}`);
  }
}

export function secureRandom(): number {
  const cryptoObj = (globalThis as unknown as {
    crypto?: { getRandomValues?: (arr: Uint32Array) => Uint32Array };
  }).crypto;
  if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    cryptoObj.getRandomValues(buf);
    return buf[0] / 4294967296;
  }
  return Math.random();
}

export function shuffleArray<T>(items: readonly T[], rng: () => number = secureRandom): T[] {
  const arr = [...items];
  for (let pass = 0; pass < 2; pass++) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
  return arr;
}

export type RajaRaniPhase =
  | 'pass_and_peek'
  | 'raja_reveal'
  | 'police_interrogation'
  | 'dramatic_reveal'
  | 'game_over';

export interface RajaRaniRoundResult {
  roundNumber: number;
  assignments: Record<string, RajaRaniRole>;
  rajaPlayerId: string;
  policePlayerId: string;
  thiefPlayerIds: string[];
  suspectedPlayerId: string;
  policeCaughtThief: boolean;
  roundPoints: Record<string, number>;
}

export interface RajaRaniState {
  players: Player[];
  totalRounds: number;
  currentRound: number;
  phase: RajaRaniPhase;
  peekIndex: number;
  assignments: Record<string, RajaRaniRole>;
  rajaPlayerId: string;
  policePlayerId: string;
  thiefPlayerIds: string[];
  scores: Record<string, number>;
  lastRoundResult: RajaRaniRoundResult | null;
  history: RajaRaniRoundResult[];
}

function dealRoundAssignments(
  players: Player[],
  rng: () => number = secureRandom
): {
  assignments: Record<string, RajaRaniRole>;
  rajaPlayerId: string;
  policePlayerId: string;
  thiefPlayerIds: string[];
} {
  const roles = shuffleArray(getRolesForPlayerCount(players.length), rng);
  const assignments: Record<string, RajaRaniRole> = {};
  let rajaPlayerId = '';
  let policePlayerId = '';
  const thiefPlayerIds: string[] = [];

  players.forEach((player, idx) => {
    const role = roles[idx];
    assignments[player.id] = role;
    if (role === 'Raja') rajaPlayerId = player.id;
    if (role === 'Police') policePlayerId = player.id;
    if (role === 'Thirudan') thiefPlayerIds.push(player.id);
  });

  return { assignments, rajaPlayerId, policePlayerId, thiefPlayerIds };
}

export function createRajaRaniGame(
  players: Player[],
  totalRounds = 5,
  rng: () => number = Math.random
): RajaRaniState {
  if (players.length < RAJA_RANI_MIN_PLAYERS || players.length > RAJA_RANI_MAX_PLAYERS) {
    throw new Error(
      `Raja Rani requires ${RAJA_RANI_MIN_PLAYERS}–${RAJA_RANI_MAX_PLAYERS} players.`
    );
  }
  if (totalRounds < 1 || totalRounds > 50) {
    throw new Error('Total rounds must be between 1 and 50.');
  }

  const initialScores: Record<string, number> = {};
  for (const p of players) {
    initialScores[p.id] = 0;
  }

  const dealt = dealRoundAssignments(players, rng);

  return {
    players,
    totalRounds,
    currentRound: 1,
    phase: 'pass_and_peek',
    peekIndex: 0,
    assignments: dealt.assignments,
    rajaPlayerId: dealt.rajaPlayerId,
    policePlayerId: dealt.policePlayerId,
    thiefPlayerIds: dealt.thiefPlayerIds,
    scores: initialScores,
    lastRoundResult: null,
    history: [],
  };
}

export function advancePeekTurn(state: RajaRaniState): RajaRaniState {
  if (state.phase !== 'pass_and_peek') return state;
  const nextIndex = state.peekIndex + 1;
  if (nextIndex >= state.players.length) {
    return {
      ...state,
      peekIndex: state.players.length - 1,
      phase: 'raja_reveal',
    };
  }
  return {
    ...state,
    peekIndex: nextIndex,
  };
}

export function confirmRajaReveal(state: RajaRaniState): RajaRaniState {
  if (state.phase !== 'raja_reveal') return state;
  return {
    ...state,
    phase: 'police_interrogation',
  };
}

export function submitPoliceGuess(
  state: RajaRaniState,
  suspectedPlayerId: string
): RajaRaniState {
  if (state.phase !== 'police_interrogation') {
    throw new Error('Can only submit Police guess during police_interrogation phase.');
  }
  if (suspectedPlayerId === state.policePlayerId) {
    throw new Error('Police cannot accuse themselves.');
  }
  if (suspectedPlayerId === state.rajaPlayerId) {
    throw new Error('Police cannot accuse the revealed Raja.');
  }
  if (!state.assignments[suspectedPlayerId]) {
    throw new Error('Invalid suspect player ID.');
  }

  const suspectedRole = state.assignments[suspectedPlayerId];
  const policeCaughtThief = suspectedRole === 'Thirudan';

  const roundPoints: Record<string, number> = {};
  const policeBase = RAJA_RANI_ROLES.Police.basePoints; // 500
  const thiefCount = state.thiefPlayerIds.length;
  const stolenShare = thiefCount > 0 ? Math.floor(policeBase / thiefCount) : 0;

  for (const player of state.players) {
    const role = state.assignments[player.id];
    if (role === 'Police') {
      roundPoints[player.id] = policeCaughtThief ? policeBase : 0;
    } else if (role === 'Thirudan') {
      roundPoints[player.id] = policeCaughtThief ? 0 : stolenShare;
    } else {
      roundPoints[player.id] = RAJA_RANI_ROLES[role].basePoints;
    }
  }

  const updatedScores: Record<string, number> = { ...state.scores };
  for (const [pid, pts] of Object.entries(roundPoints)) {
    updatedScores[pid] = (updatedScores[pid] ?? 0) + pts;
  }

  const roundResult: RajaRaniRoundResult = {
    roundNumber: state.currentRound,
    assignments: { ...state.assignments },
    rajaPlayerId: state.rajaPlayerId,
    policePlayerId: state.policePlayerId,
    thiefPlayerIds: [...state.thiefPlayerIds],
    suspectedPlayerId,
    policeCaughtThief,
    roundPoints,
  };

  return {
    ...state,
    phase: 'dramatic_reveal',
    scores: updatedScores,
    lastRoundResult: roundResult,
    history: [...state.history, roundResult],
  };
}

export function advanceFromDramaticReveal(
  state: RajaRaniState,
  rng: () => number = Math.random
): RajaRaniState {
  if (state.phase !== 'dramatic_reveal') return state;

  if (state.currentRound >= state.totalRounds) {
    return {
      ...state,
      phase: 'game_over',
    };
  }

  const dealt = dealRoundAssignments(state.players, rng);
  return {
    ...state,
    currentRound: state.currentRound + 1,
    phase: 'pass_and_peek',
    peekIndex: 0,
    assignments: dealt.assignments,
    rajaPlayerId: dealt.rajaPlayerId,
    policePlayerId: dealt.policePlayerId,
    thiefPlayerIds: dealt.thiefPlayerIds,
    lastRoundResult: null,
  };
}

export function getRajaRaniStandings(state: RajaRaniState): Array<{ player: Player; points: number }> {
  return [...state.players]
    .map((player) => ({
      player,
      points: state.scores[player.id] ?? 0,
    }))
    .sort((a, b) => b.points - a.points);
}
