import test from 'node:test';
import assert from 'node:assert/strict';
import { Player } from '../../types/party';
import {
  advanceFromDramaticReveal,
  advancePeekTurn,
  confirmRajaReveal,
  createRajaRaniGame,
  getRolesForPlayerCount,
  RAJA_RANI_ROLES,
  submitPoliceGuess,
} from '../rajaRani/engine';
import { DEMON_DATASET, pickNextDemon } from '../daylightMafia/demons';
import {
  advanceAfterSunrise,
  advanceReviewTurn,
  createDaylightMafiaGame,
  DISCUSSION_DURATION_SECONDS,
  getAlivePlayers,
  getMafiaRoleDistribution,
  getVoteWeight,
  pickNextClue,
  proceedToDayVote,
  proceedToDiscussionFromArrival,
  revealDoctor,
  SECRET_CLUE_DECK,
  submitUnifiedTurn,
  triggerDemonReveal,
  triggerSunrise,
} from '../daylightMafia/engine';

function makePlayers(count: number): Player[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `p${i + 1}`,
    name: `Player ${i + 1}`,
  }));
}

const fixedRng = () => 0.5;

test('Raja Rani: auto-scales roles for 4–10 players with 2 Thieves for 7+', () => {
  assert.throws(() => getRolesForPlayerCount(3));
  assert.throws(() => getRolesForPlayerCount(11));

  for (let count = 4; count <= 10; count++) {
    const roles = getRolesForPlayerCount(count);
    assert.equal(roles.length, count, `Expected ${count} roles`);
    assert.equal(roles.filter((r) => r === 'Raja').length, 1);
    assert.equal(roles.filter((r) => r === 'Rani').length, 1);
    assert.equal(roles.filter((r) => r === 'Police').length, 1);

    const thiefCount = roles.filter((r) => r === 'Thirudan').length;
    assert.equal(thiefCount, count >= 7 ? 2 : 1);
  }
});

test('Raja Rani: Police catches Thirudan vs wrong guess Thief steal (1 & 2 Thieves)', () => {
  const players5 = makePlayers(5);
  let state = createRajaRaniGame(players5, 2, fixedRng);
  assert.equal(state.phase, 'pass_and_peek');

  for (let i = 0; i < players5.length; i++) {
    state = advancePeekTurn(state);
  }
  state = confirmRajaReveal(state);

  const thiefId = state.thiefPlayerIds[0];
  state = submitPoliceGuess(state, thiefId);
  assert.equal(state.lastRoundResult?.policeCaughtThief, true);
  assert.equal(state.lastRoundResult?.roundPoints[state.policePlayerId], 500);
  assert.equal(state.lastRoundResult?.roundPoints[thiefId], 0);

  state = advanceFromDramaticReveal(state, fixedRng);
  for (let i = 0; i < players5.length; i++) {
    state = advancePeekTurn(state);
  }
  state = confirmRajaReveal(state);

  const innocentId = state.players.find(
    (p) =>
      p.id !== state.rajaPlayerId &&
      p.id !== state.policePlayerId &&
      !state.thiefPlayerIds.includes(p.id)
  )!.id;

  const wrongRound = submitPoliceGuess(state, innocentId);
  assert.equal(wrongRound.lastRoundResult?.policeCaughtThief, false);
  assert.equal(wrongRound.lastRoundResult?.roundPoints[wrongRound.policePlayerId], 0);
  assert.equal(
    wrongRound.lastRoundResult?.roundPoints[wrongRound.thiefPlayerIds[0]],
    RAJA_RANI_ROLES.Police.basePoints
  );

  const finalState = advanceFromDramaticReveal(wrongRound, fixedRng);
  assert.equal(finalState.phase, 'game_over');

  const players8 = makePlayers(8);
  let state8 = createRajaRaniGame(players8, 1, fixedRng);
  for (let i = 0; i < players8.length; i++) {
    state8 = advancePeekTurn(state8);
  }
  state8 = confirmRajaReveal(state8);
  const innocent8 = state8.players.find(
    (p) =>
      p.id !== state8.rajaPlayerId &&
      p.id !== state8.policePlayerId &&
      !state8.thiefPlayerIds.includes(p.id)
  )!.id;
  state8 = submitPoliceGuess(state8, innocent8);
  assert.equal(state8.lastRoundResult?.policeCaughtThief, false);
  for (const tid of state8.thiefPlayerIds) {
    assert.equal(state8.lastRoundResult?.roundPoints[tid], 250);
  }
});

test('Daylight Mafia: role distribution scales cleanly for 5–14 players', () => {
  assert.throws(() => getMafiaRoleDistribution(4));
  assert.throws(() => getMafiaRoleDistribution(15));

  for (let count = 5; count <= 14; count++) {
    const dist = getMafiaRoleDistribution(count);
    assert.equal(dist.mafia + dist.doctor + dist.detective + dist.villager, count);
    assert.equal(dist.doctor, 1);
    assert.equal(dist.detective, 1);
  }
});

test('Daylight Demons: 65+ unique clues & 100 unique demons never repeat; roles randomize', () => {
  assert.ok(SECRET_CLUE_DECK.length >= 65, 'Must have at least 65 unique clues');
  assert.equal(DEMON_DATASET.length, 100, 'Must have exactly 100 unique demons');

  const seenClues = new Set<string>();
  const usedClues: string[] = [];
  for (let i = 0; i < 65; i++) {
    const clue = pickNextClue(usedClues, () => (i % 7) / 10);
    assert.equal(seenClues.has(clue.word), false, `Repeated clue ${clue.word} at index ${i}`);
    seenClues.add(clue.word);
    usedClues.push(clue.word);
  }
  assert.equal(seenClues.size, 65);

  const seenDemons = new Set<string>();
  const usedDemons: string[] = [];
  for (let i = 0; i < 100; i++) {
    const demon = pickNextDemon(usedDemons, () => (i % 9) / 10);
    assert.equal(seenDemons.has(demon.name), false, `Repeated demon ${demon.name} at index ${i}`);
    seenDemons.add(demon.name);
    usedDemons.push(demon.name);
  }
  assert.equal(seenDemons.size, 100);

  const players = makePlayers(6);
  const g1 = createDaylightMafiaGame(players, [], [], () => 0.1);
  const g2 = createDaylightMafiaGame(players, [], [], () => 0.8);
  const r1 = g1.playerStates.map((ps) => ps.role).join(',');
  const r2 = g2.playerStates.map((ps) => ps.role).join(',');
  assert.notEqual(r1, r2, 'Different RNG seeds should produce different role orders');
});

test('Daylight Demons: Review -> Demon Arrival -> 5m Discussion -> Vote/Act -> Sunrise & Round 2', () => {
  assert.equal(DISCUSSION_DURATION_SECONDS, 300);
  assert.equal(getVoteWeight('Hunter'), 2);
  assert.equal(getVoteWeight('Demon'), 1);

  const players = makePlayers(6);
  let state = createDaylightMafiaGame(players, [], [], fixedRng);
  assert.equal(state.phase, 'character_review');
  const clueWord = state.currentClue.word;

  // Complete character review for all 6 players -> enters demon_wait -> triggerDemonReveal -> demon_arrival
  for (let i = 0; i < 6; i++) {
    state = advanceReviewTurn(state);
  }
  assert.equal(state.phase, 'demon_wait');
  state = triggerDemonReveal(state);
  assert.equal(state.phase, 'demon_arrival');
  assert.ok(state.currentDemon.name.length > 0);
  state = proceedToDiscussionFromArrival(state);
  assert.equal(state.phase, 'day_discussion');

  state = revealDoctor(state);
  assert.equal(state.doctorRevealed, true);

  state = proceedToDayVote(state);
  const demonPs = state.playerStates.find((ps) => ps.role === 'Demon')!;
  const healerPs = state.playerStates.find((ps) => ps.role === 'Healer')!;
  const hunterPs = state.playerStates.find((ps) => ps.role === 'Hunter')!;
  const villagers = state.playerStates.filter((ps) => ps.role === 'Villager');

  for (const ps of getAlivePlayers(state)) {
    if (ps.player.id === demonPs.player.id) {
      state = submitUnifiedTurn(state, ps.player.id, {
        voteTargetId: villagers[0].player.id,
        actionTargetId: villagers[0].player.id,
      });
    } else if (ps.player.id === healerPs.player.id) {
      state = submitUnifiedTurn(state, ps.player.id, {
        voteTargetId: villagers[0].player.id,
        actionTargetId: villagers[0].player.id,
      });
    } else if (ps.player.id === hunterPs.player.id) {
      state = submitUnifiedTurn(state, ps.player.id, {
        voteTargetId: villagers[1].player.id,
      });
    } else if (ps.player.id === villagers[0].player.id) {
      state = submitUnifiedTurn(state, ps.player.id, {
        voteTargetId: villagers[1].player.id,
      });
    } else {
      state = submitUnifiedTurn(state, ps.player.id, {
        voteTargetId: 'skip',
      });
    }
  }

  assert.equal(state.phase, 'sunrise_wait');
  state = triggerSunrise(state);
  assert.equal(state.phase, 'day_morning');
  assert.equal(state.lastRoundSummary?.wasSaved, true);
  assert.equal(state.lastRoundSummary?.murderedPlayerId, null);
  assert.equal(state.lastRoundSummary?.votedOutPlayerId, villagers[1].player.id);
  assert.equal(state.roundHistory.length, 1);

  state = advanceAfterSunrise(state);
  assert.equal(state.roundNumber, 2);
  assert.equal(state.phase, 'day_discussion');
  assert.equal(state.currentClue.word, clueWord);

  state = proceedToDayVote(state);
  for (const ps of getAlivePlayers(state)) {
    if (ps.player.id === demonPs.player.id) {
      state = submitUnifiedTurn(state, ps.player.id, {
        voteTargetId: healerPs.player.id,
        actionTargetId: healerPs.player.id,
      });
    } else if (ps.player.id === healerPs.player.id) {
      state = submitUnifiedTurn(state, ps.player.id, {
        voteTargetId: demonPs.player.id,
        actionTargetId: healerPs.player.id,
      });
    } else {
      state = submitUnifiedTurn(state, ps.player.id, {
        voteTargetId: demonPs.player.id,
      });
    }
  }
  state = triggerSunrise(state);
  state = advanceAfterSunrise(state);

  assert.equal(state.phase, 'game_over');
  assert.equal(state.winner, 'villagers');
  assert.equal(state.roundHistory.length, 2);
});

test('Clue deck has 150+ unique clues across 20+ categories & role assignment is truly random', () => {
  const uniqueWords = new Set(SECRET_CLUE_DECK.map((c) => c.word));
  const uniqueCategories = new Set(SECRET_CLUE_DECK.map((c) => c.category));
  assert.ok(uniqueWords.size >= 150, `Expected >=150 unique clues, got ${uniqueWords.size}`);
  assert.ok(uniqueCategories.size >= 20, `Expected >=20 categories, got ${uniqueCategories.size}`);

  // Picking 150 consecutive clues without repeats
  const picked: string[] = [];
  for (let i = 0; i < 150; i++) {
    const clue = pickNextClue(picked);
    assert.ok(!picked.includes(clue.word), `Repeated clue within 150 picks: ${clue.word}`);
    picked.push(clue.word);
  }

  // Verify unbiased random role distribution across 120 deals (6 players)
  const players = makePlayers(6);
  const demonCounts: Record<string, number> = {};
  const rajaCounts: Record<string, number> = {};
  for (let i = 0; i < 120; i++) {
    const mafia = createDaylightMafiaGame(players);
    const demon = mafia.playerStates.find((ps) => ps.role === 'Demon')!;
    demonCounts[demon.player.id] = (demonCounts[demon.player.id] ?? 0) + 1;

    const rr = createRajaRaniGame(players, 3);
    rajaCounts[rr.rajaPlayerId] = (rajaCounts[rr.rajaPlayerId] ?? 0) + 1;
  }

  for (const p of players) {
    assert.ok((demonCounts[p.id] ?? 0) >= 5, `Player ${p.id} rarely got Demon: ${demonCounts[p.id]}`);
    assert.ok((rajaCounts[p.id] ?? 0) >= 5, `Player ${p.id} rarely got Raja: ${rajaCounts[p.id]}`);
  }
});
