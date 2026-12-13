export interface Player {
  id: string;
  name: string;
}

export interface MvpEntry {
  playerId: string;
  totalPoints: number;
  gamesPlayed: number;
  pointsByGame: Record<string, number>;
}

export type GameId =
  | 'raja-rani'
  | 'daylight-mafia'
  | 'undercover-signal'
  | 'two-truths-bluff'
  | 'midnight-wavelength';

export interface GameScreenProps {
  onExitToHub: () => void;
}

export interface GameCartridge {
  id: GameId;
  title: string;
  subtitle: string;
  description: string;
  minPlayers: number;
  maxPlayers: number;
  estimatedMinutes: string;
  accentColor: string;
  status: 'playable' | 'coming_soon';
  tags: string[];
  ScreenComponent?: React.ComponentType<GameScreenProps>;
}
