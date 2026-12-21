import assert from 'node:assert/strict';
import {
  parseTeams,
  generateRoundRobin,
  generateKnockout,
  propagateKnockout,
  generateGroupsKnockout,
  computeStandings,
  nextPowerOfTwo,
  formatWhatsAppText,
} from '../../assets/tournament-generator/logic.mjs';

const TEST_COUNTS = [2, 3, 4, 5, 7, 8, 9, 16, 17];
const makeTeams = (n) => Array.from({ length: n }, (_, i) => `Team ${i + 1}`);

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`✓ ${name}`);
}

for (const n of TEST_COUNTS) {
  test(`Round-robin single leg (${n} teams): no duplicate per round, every pair once`, () => {
    const teams = makeTeams(n);
    const { rounds, totalMatches, totalRounds } = generateRoundRobin(teams, { doubleRound: false });
    const expectedRounds = n % 2 === 0 ? n - 1 : n;
    const expectedMatches = (n * (n - 1)) / 2;

    assert.equal(totalRounds, expectedRounds);
    assert.equal(rounds.length, expectedRounds);
    assert.equal(totalMatches, expectedMatches);

    const seenPairs = new Set();
    const byeCount = new Map(teams.map((t) => [t, 0]));

    for (const round of rounds) {
      const playingThisRound = new Set();
      for (const m of round.matches) {
        assert.notEqual(m.home, m.away, 'team cannot play itself');
        assert.ok(!playingThisRound.has(m.home), `${m.home} played twice in round ${round.number}`);
        assert.ok(!playingThisRound.has(m.away), `${m.away} played twice in round ${round.number}`);
        playingThisRound.add(m.home);
        playingThisRound.add(m.away);

        const pairKey = [m.home, m.away].sort().join('||');
        assert.ok(!seenPairs.has(pairKey), `duplicate pair ${pairKey}`);
        seenPairs.add(pairKey);
      }

      if (n % 2 === 1) {
        assert.ok(round.bye, `odd count ${n} must have a bye in round ${round.number}`);
        assert.ok(!playingThisRound.has(round.bye), 'bye team cannot also play in same round');
        assert.equal(playingThisRound.size, n - 1);
        byeCount.set(round.bye, byeCount.get(round.bye) + 1);
      } else {
        assert.equal(round.bye, null);
        assert.equal(playingThisRound.size, n);
      }
    }

    assert.equal(seenPairs.size, expectedMatches);
    if (n % 2 === 1) {
      for (const [team, count] of byeCount) {
        assert.equal(count, 1, `${team} should have exactly 1 bye in single round-robin`);
      }
    }
  });

  test(`Round-robin double leg (${n} teams): every ordered home/away pair exactly once`, () => {
    const teams = makeTeams(n);
    const { rounds, totalMatches, totalRounds } = generateRoundRobin(teams, { doubleRound: true });
    const expectedRounds = (n % 2 === 0 ? n - 1 : n) * 2;
    const expectedMatches = n * (n - 1);

    assert.equal(totalRounds, expectedRounds);
    assert.equal(totalMatches, expectedMatches);

    const directedPairs = new Set();
    for (const round of rounds) {
      const playingThisRound = new Set();
      for (const m of round.matches) {
        assert.ok(!playingThisRound.has(m.home));
        assert.ok(!playingThisRound.has(m.away));
        playingThisRound.add(m.home);
        playingThisRound.add(m.away);

        const key = `${m.home} -> ${m.away}`;
        assert.ok(!directedPairs.has(key), `duplicate home/away match ${key}`);
        directedPairs.add(key);
      }
    }

    assert.equal(directedPairs.size, expectedMatches);
  });

  test(`Knockout bracket (${n} teams): power-of-2 size, right byes to top seeds, n-1 matches`, () => {
    const teams = makeTeams(n);
    const ko = generateKnockout(teams, { shuffle: false });
    const expectedSize = nextPowerOfTwo(n);
    const expectedByes = expectedSize - n;
    const expectedRounds = Math.log2(expectedSize);

    assert.equal(ko.bracketSize, expectedSize);
    assert.equal(ko.byesCount, expectedByes);
    assert.equal(ko.totalMatches, n - 1);
    assert.equal(ko.totalRounds, expectedRounds);

    const r0 = ko.rounds[0];
    assert.equal(r0.matches.length, expectedSize / 2);

    const actualByes = r0.matches.filter((m) => m.isBye);
    assert.equal(actualByes.length, expectedByes);

    // Every BYE must go to the top seeds (Team 1 .. Team expectedByes)
    const byeRecipients = new Set(actualByes.map((m) => m.home || m.away));
    for (let i = 0; i < expectedByes; i += 1) {
      assert.ok(byeRecipients.has(teams[i]), `top seed ${teams[i]} should get a BYE`);
    }

    // All teams appear exactly once in Round 0, and no BYE vs BYE
    const placed = [];
    for (const m of r0.matches) {
      assert.ok(m.home || m.away, 'match cannot be empty BYE vs BYE');
      if (m.home) placed.push(m.home);
      if (m.away) placed.push(m.away);
    }
    assert.equal(placed.length, n);
    assert.equal(new Set(placed).size, n);

    // If there is a Round 1, BYE recipients must already be propagated into Round 1
    if (ko.rounds.length > 1) {
      const r1Teams = ko.rounds[1].matches.flatMap((m) => [m.home, m.away]).filter(Boolean);
      assert.equal(r1Teams.length, expectedByes);
      for (const team of byeRecipients) {
        assert.ok(r1Teams.includes(team), `BYE winner ${team} must auto-advance to Round 2`);
      }
    }

    // Play out every match in the bracket and verify a single champion emerges
    const simulated = ko.rounds.map((r) => ({
      ...r,
      matches: r.matches.map((m) => ({ ...m })),
    }));
    let playableCount = 0;
    let current = simulated;
    for (let r = 0; r < current.length; r += 1) {
      for (const m of current[r].matches) {
        if (m.isBye) continue;
        assert.ok(m.home && m.away, `round ${r + 1} playable match must have both teams`);
        m.homeScore = '2';
        m.awayScore = '1';
        playableCount += 1;
      }
      current = propagateKnockout(current);
    }
    assert.equal(playableCount, n - 1, `total playable knockout matches must be n-1 (${n - 1})`);
  });
}

test('Standings tiebreaker order: points -> wins -> goal difference -> goals for', () => {
  const teams = ['Alpha', 'Beta', 'Gamma', 'Delta'];
  const rounds = [
    {
      number: 1,
      leg: 1,
      bye: null,
      matches: [
        // Alpha: 1W 0D 1L = 3 pts, 1 win, GD 0, GF 4
        // Beta:  0W 3D 0L = 3 pts, 0 wins, GD 0, GF 3 (behind Alpha on wins!)
        // Gamma: 1W 0D 1L = 3 pts, 1 win, GD +2, GF 3 (ahead of Alpha on GD!)
        // Delta: 1W 0D 1L = 3 pts, 1 win, GD 0, GF 2 (behind Alpha on GF!)
        { id: '1', home: 'Alpha', away: 'Delta', homeScore: '3', awayScore: '1' },
        { id: '2', home: 'Gamma', away: 'Alpha', homeScore: '3', awayScore: '1' },
        { id: '3', home: 'Delta', away: 'Gamma', homeScore: '1', awayScore: '0' },
        { id: '4', home: 'Beta', away: 'Beta', homeScore: '', awayScore: '' },
      ],
    },
  ];
  // Use clean separate matches to test exact tiebreaker hierarchy
  const cleanRounds = [
    {
      number: 1,
      leg: 1,
      bye: null,
      matches: [
        { id: 'm1', home: 'Gamma', away: 'Delta', homeScore: '3', awayScore: '0' }, // Gamma +3, 3pts, 1W
        { id: 'm2', home: 'Delta', away: 'Gamma', homeScore: '1', awayScore: '0' }, // Delta 3pts, 1W, GD -2, GF 1; Gamma 3pts, 1W, GD +2, GF 3
        { id: 'm3', home: 'Alpha', away: 'Beta', homeScore: '2', awayScore: '2' },
        { id: 'm4', home: 'Alpha', away: 'Beta', homeScore: '1', awayScore: '1' },
        { id: 'm5', home: 'Alpha', away: 'Beta', homeScore: '0', awayScore: '0' }, // Alpha & Beta: 3pts, 0W, GD 0, GF 3
      ],
    },
  ];
  const table = computeStandings(teams, cleanRounds);
  assert.deepEqual(
    table.map((r) => r.team),
    ['Gamma', 'Delta', 'Alpha', 'Beta'],
  );
  assert.equal(table[0].wins, 1);
  assert.equal(table[0].gd, 2);
  assert.equal(table[1].wins, 1);
  assert.equal(table[1].gd, -2);
  assert.equal(table[2].wins, 0);

  // Verify GF tiebreaker when pts, wins, and GD are equal
  const gfRounds = [
    {
      number: 1,
      leg: 1,
      bye: null,
      matches: [
        { id: 'g1', home: 'Alpha', away: 'Gamma', homeScore: '4', awayScore: '4' }, // Alpha 1pt, 0W, GD 0, GF 4
        { id: 'g2', home: 'Beta', away: 'Delta', homeScore: '1', awayScore: '1' }, // Beta 1pt, 0W, GD 0, GF 1
      ],
    },
  ];
  const gfTable = computeStandings(['Beta', 'Alpha', 'Delta', 'Gamma'], gfRounds);
  assert.equal(gfTable[0].team, 'Alpha');
  assert.equal(gfTable[0].gf, 4);
  assert.equal(gfTable[2].team, 'Beta');
  assert.equal(gfTable[2].gf, 1);
});

test('Groups + Knockout (8 teams, 2 groups, top 2 advance): cross-pairing 1º A x 2º B', () => {
  const teams = makeTeams(8);
  const gk = generateGroupsKnockout(teams, {
    groupCount: 2,
    advancePerGroup: 2,
    doubleRound: false,
    formatSlot: (rank, letter) => `${rank}º ${letter}`,
  });

  assert.equal(gk.groups.length, 2);
  assert.equal(gk.groups[0].teams.length, 4);
  assert.equal(gk.groups[1].teams.length, 4);
  assert.equal(gk.groups[0].totalMatches, 6);
  assert.equal(gk.groups[1].totalMatches, 6);
  assert.equal(gk.knockout.totalMatches, 3);
  assert.equal(gk.totalMatches, 15);
  assert.equal(gk.totalRounds, 5); // 3 group rounds + 2 knockout rounds

  const semis = gk.knockout.rounds[0].matches;
  assert.equal(semis[0].home, '1º A');
  assert.equal(semis[0].away, '2º B');
  assert.equal(semis[1].home, '1º B');
  assert.equal(semis[1].away, '2º A');
});

test('Groups + Knockout (16 teams, 4 groups, top 2 advance): cross-pairing opposite halves', () => {
  const teams = makeTeams(16);
  const gk = generateGroupsKnockout(teams, {
    groupCount: 4,
    advancePerGroup: 2,
    doubleRound: false,
    formatSlot: (rank, letter) => `${rank}º ${letter}`,
  });
  assert.equal(gk.groups.length, 4);
  assert.equal(gk.knockout.rounds[0].matches.length, 4);
  assert.deepEqual(
    gk.knockout.rounds[0].matches.map((m) => `${m.home} x ${m.away}`),
    ['1º A x 2º B', '1º C x 2º D', '1º B x 2º A', '1º D x 2º C'],
  );
  assert.equal(gk.totalMatches, 24 + 7);
});

test('parseTeams trims, ignores blank lines, deduplicates, and caps at 64', () => {
  const raw = '  A  \n\nB\nA\n';
  assert.deepEqual(parseTeams(raw), ['A', 'B', 'A (2)']);
  const many = Array.from({ length: 80 }, (_, i) => `T${i}`).join('\n');
  assert.equal(parseTeams(many).length, 64);
});

test('formatWhatsAppText outputs clean shareable summary', () => {
  const rr = generateRoundRobin(['Flamengo', 'Palmeiras', 'São Paulo'], { doubleRound: false });
  const text = formatWhatsAppText(
    { title: 'Copa Teste', format: 'league', teams: ['Flamengo', 'Palmeiras', 'São Paulo'], ...rr },
    {
      defaultTitle: 'Campeonato',
      counter: (m, r) => `${m} jogos em ${r} rodadas`,
      round: (n) => `Rodada ${n}`,
      bye: 'Folga',
      standingsTitle: 'Classificação',
      ptsShort: 'pts',
      playedShort: 'J',
      winShort: 'V',
      gdShort: 'SG',
      koRound: {},
      group: (l) => `Grupo ${l}`,
      knockoutStage: 'Mata-mata',
      tbd: 'A definir',
      footerCredit: 'Gerado em prancheta.cloud',
    },
  );
  assert.ok(text.includes('*COPA TESTE*'));
  assert.ok(text.includes('3 jogos em 3 rodadas'));
  assert.ok(text.includes('_Folga:'));
});

console.log(`\nAll ${passed} tests passed.`);
