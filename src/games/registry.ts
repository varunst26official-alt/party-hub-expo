import { GameCartridge, GameId } from '../types/party';
import { COLORS } from '../theme/colors';
import { RajaRaniScreen } from './rajaRani/RajaRaniScreen';
import { DaylightMafiaScreen } from './daylightMafia/DaylightMafiaScreen';

export const GAME_REGISTRY: GameCartridge[] = [
  {
    id: 'raja-rani',
    title: 'Raja Rani',
    subtitle: 'Royal Court Chit Game',
    description:
      'Pass & peek secret chits. Raja commands the court while Police hunts the Thirudan — miss and the Thief steals 500 pts!',
    minPlayers: 4,
    maxPlayers: 10,
    estimatedMinutes: '10–20m',
    accentColor: COLORS.gold,
    status: 'playable',
    tags: ['Pass & Peek', 'Bluffing', 'Classic'],
    ScreenComponent: RajaRaniScreen,
  },
  {
    id: 'daylight-mafia',
    title: 'Demons & Villagers',
    subtitle: 'Eyes-Open Clue & Demon Hunt',
    description:
      '100 unique folklore demons! Peek your secret clue, witness the Demon’s arrival, debate for 5 mins, and vote before Sunrise.',
    minPlayers: 5,
    maxPlayers: 14,
    estimatedMinutes: '15–25m',
    accentColor: COLORS.crimson,
    status: 'playable',
    tags: ['Social Deduction', '100 Demons', 'Sunrise'],
    ScreenComponent: DaylightMafiaScreen,
  },
  {
    id: 'undercover-signal',
    title: 'Undercover Signal',
    subtitle: 'Secret Word Impostor',
    description:
      'Everyone gets a secret word except the Undercover agent who receives a closely related decoy word. Drop 1-word clues and spot the odd one out.',
    minPlayers: 4,
    maxPlayers: 12,
    estimatedMinutes: '10–15m',
    accentColor: COLORS.cyan,
    status: 'coming_soon',
    tags: ['Wordplay', 'Coming Soon'],
  },
  {
    id: 'two-truths-bluff',
    title: 'Two Truths & A Bluff',
    subtitle: 'Rapid-Fire Lie Detector',
    description:
      'Spin the hot seat, craft two truths and one outrageous bluff, and score points for fooling the room.',
    minPlayers: 3,
    maxPlayers: 12,
    estimatedMinutes: '10m',
    accentColor: COLORS.purple,
    status: 'coming_soon',
    tags: ['Icebreaker', 'Coming Soon'],
  },
  {
    id: 'midnight-wavelength',
    title: 'Midnight Wavelength',
    subtitle: 'Mind-Sync Spectrum',
    description:
      'One psychic peeks the hidden target on a 0–100 spectrum and gives a single clue. Can your squad dial in the exact spot?',
    minPlayers: 4,
    maxPlayers: 12,
    estimatedMinutes: '15m',
    accentColor: COLORS.emerald,
    status: 'coming_soon',
    tags: ['Co-op / Team', 'Coming Soon'],
  },
];

export function getGameById(id: GameId): GameCartridge | undefined {
  return GAME_REGISTRY.find((game) => game.id === id);
}
