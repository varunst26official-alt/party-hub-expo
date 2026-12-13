import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { PartyProvider } from './src/context/PartyContext';
import { HubScreen } from './src/screens/HubScreen';
import { getGameById } from './src/games/registry';
import { GameId } from './src/types/party';

export default function App() {
  const [activeGameId, setActiveGameId] = useState<GameId | null>(null);

  const activeCartridge = activeGameId ? getGameById(activeGameId) : undefined;
  const ActiveGameScreen = activeCartridge?.ScreenComponent;

  return (
    <PartyProvider>
      <StatusBar style="light" />
      {ActiveGameScreen ? (
        <ActiveGameScreen onExitToHub={() => setActiveGameId(null)} />
      ) : (
        <HubScreen onSelectGame={(game) => setActiveGameId(game.id)} />
      )}
    </PartyProvider>
  );
}
