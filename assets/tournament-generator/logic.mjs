export const MIN_TEAMS = 2;
export const MAX_TEAMS = 64;

export function parseTeams(raw) {
  const lines = String(raw ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, MAX_TEAMS);

  const seen = new Map();
  return lines.map((name) => {
    const count = seen.get(name) || 0;
    seen.set(name, count + 1);
    return count === 0 ? name : `${name} (${count + 1})`;
  });
}

export function shuffleArray(items, rng = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function nextPowerOfTwo(n) {
  if (n <= 2) return 2;
  let size = 2;
  while (size < n) size *= 2;
  return size;
}

export function buildSeedOrder(size) {
  let order = [1, 2];
  while (order.length < size) {
    const nextSize = order.length * 2;
    const expanded = [];
    for (const seed of order) {
      expanded.push(seed, nextSize + 1 - seed);
    }
    order = expanded;
  }
  return order;
}

export function generateRoundRobin(teams, { doubleRound = false, idPrefix = 'rr' } = {}) {
  if (!Array.isArray(teams) || teams.length < MIN_TEAMS || teams.length > MAX_TEAMS) {
    throw new RangeError(`Team count must be between ${MIN_TEAMS} and ${MAX_TEAMS}`);
  }

  const list = teams.length % 2 === 0 ? [...teams] : [...teams, null];
  const total = list.length;
  const roundsCount = total - 1;
  const half = total / 2;
  const rotating = list.slice(1);
  const firstLeg = [];
  let matchSeq = 1;

  for (let r = 0; r < roundsCount; r += 1) {
    const roundList = [list[0], ...rotating];
    const matches = [];
    let bye = null;

    for (let i = 0; i < half; i += 1) {
      const a = roundList[i];
      const b = roundList[total - 1 - i];
      if (a === null || b === null) {
        bye = a === null ? b : a;
        continue;
      }
      const flip = i === 0 ? r % 2 === 1 : (r + i) % 2 === 1;
      matches.push({
        id: `${idPrefix}-${matchSeq++}`,
        home: flip ? b : a,
        away: flip ? a : b,
        homeScore: '',
        awayScore: '',
      });
    }

    firstLeg.push({
      number: r + 1,
      leg: 1,
      bye,
      matches,
    });

    rotating.unshift(rotating.pop());
  }

  if (!doubleRound) {
    const totalMatches = firstLeg.reduce((sum, round) => sum + round.matches.length, 0);
    return {
      rounds: firstLeg,
      totalMatches,
      totalRounds: firstLeg.length,
    };
  }

  const secondLeg = firstLeg.map((round, index) => ({
    number: roundsCount + index + 1,
    leg: 2,
    bye: round.bye,
    matches: round.matches.map((match) => ({
      id: `${idPrefix}-${matchSeq++}`,
      home: match.away,
      away: match.home,
      homeScore: '',
      awayScore: '',
    })),
  }));

  const rounds = [...firstLeg, ...secondLeg];
  const totalMatches = rounds.reduce((sum, round) => sum + round.matches.length, 0);
  return {
    rounds,
    totalMatches,
    totalRounds: rounds.length,
  };
}

export function getKnockoutRoundKey(slots) {
  if (slots === 2) return 'final';
  if (slots === 4) return 'semifinal';
  if (slots === 8) return 'quarterfinal';
  if (slots === 16) return 'round16';
  if (slots === 32) return 'round32';
  return 'round64';
}

export function getKnockoutWinner(match) {
  if (match.isBye) {
    return match.home || match.away || '';
  }
  if (!match.home || !match.away) return '';
  if (match.homeScore === '' || match.awayScore === '') return '';
  const hs = Number(match.homeScore);
  const as = Number(match.awayScore);
  if (!Number.isFinite(hs) || !Number.isFinite(as) || hs === as) return '';
  return hs > as ? match.home : match.away;
}

export function propagateKnockout(rounds) {
  const next = rounds.map((round) => ({
    ...round,
    matches: round.matches.map((match) => ({ ...match })),
  }));

  for (let r = 0; r < next.length - 1; r += 1) {
    const currentMatches = next[r].matches;
    const targetMatches = next[r + 1].matches;
    for (let i = 0; i < targetMatches.length; i += 1) {
      const prevHome = getKnockoutWinner(currentMatches[i * 2]);
      const prevAway = getKnockoutWinner(currentMatches[i * 2 + 1]);
      const target = targetMatches[i];
      if (target.home !== prevHome || target.away !== prevAway) {
        target.home = prevHome;
        target.away = prevAway;
        target.homeScore = '';
        target.awayScore = '';
      }
    }
  }

  return next;
}

export function generateKnockout(teams, { shuffle = false, rng = Math.random, idPrefix = 'ko' } = {}) {
  if (!Array.isArray(teams) || teams.length < MIN_TEAMS || teams.length > MAX_TEAMS) {
    throw new RangeError(`Team count must be between ${MIN_TEAMS} and ${MAX_TEAMS}`);
  }

  const ordered = shuffle ? shuffleArray(teams, rng) : [...teams];
  const bracketSize = nextPowerOfTwo(ordered.length);
  const byesCount = bracketSize - ordered.length;
  const seedOrder = buildSeedOrder(bracketSize);

  const rounds = [];
  let slots = bracketSize;
  let roundIndex = 0;

  while (slots >= 2) {
    const matchCount = slots / 2;
    const matches = [];
    for (let i = 0; i < matchCount; i += 1) {
      if (roundIndex === 0) {
        const seedA = seedOrder[i * 2];
        const seedB = seedOrder[i * 2 + 1];
        const teamA = seedA <= ordered.length ? ordered[seedA - 1] : null;
        const teamB = seedB <= ordered.length ? ordered[seedB - 1] : null;
        const isBye = teamA === null || teamB === null;
        matches.push({
          id: `${idPrefix}-${roundIndex}-${i}`,
          seedHome: seedA <= ordered.length ? seedA : null,
          seedAway: seedB <= ordered.length ? seedB : null,
          home: teamA || '',
          away: teamB || '',
          isBye,
          homeScore: '',
          awayScore: '',
        });
      } else {
        matches.push({
          id: `${idPrefix}-${roundIndex}-${i}`,
          seedHome: null,
          seedAway: null,
          home: '',
          away: '',
          isBye: false,
          homeScore: '',
          awayScore: '',
        });
      }
    }
    rounds.push({
      number: roundIndex + 1,
      key: getKnockoutRoundKey(slots),
      slots,
      matches,
    });
    slots /= 2;
    roundIndex += 1;
  }

  const propagated = propagateKnockout(rounds);

  return {
    bracketSize,
    byesCount,
    totalMatches: ordered.length - 1,
    totalRounds: propagated.length,
    rounds: propagated,
  };
}

export function getGroupLetters(count) {
  const letters = [];
  for (let i = 0; i < count; i += 1) {
    letters.push(String.fromCharCode(65 + i));
  }
  return letters;
}

export function buildGroupKnockoutQualifiers(groupLetters, advancePerGroup, formatSlot) {
  const G = groupLetters.length;
  const A = advancePerGroup;
  const label = (rank, letter) => (formatSlot ? formatSlot(rank, letter) : `${rank}º ${letter}`);

  if (A === 2 && G % 2 === 0) {
    // Classic World Cup cross-pairing: (1st A vs 2nd B), (1st C vs 2nd D), ..., (1st B vs 2nd A), (1st D vs 2nd C)
    const leftPairs = [];
    const rightPairs = [];
    for (let i = 0; i < G; i += 2) {
      const g1 = groupLetters[i];
      const g2 = groupLetters[i + 1];
      leftPairs.push([label(1, g1), label(2, g2)]);
      rightPairs.push([label(1, g2), label(2, g1)]);
    }
    return [...leftPairs, ...rightPairs].flat();
  }

  // General case: seed by rank (all 1sts, then reversed 2nds, etc.) so same-group teams are separated
  const seeded = [];
  for (let rank = 1; rank <= A; rank += 1) {
    const orderedGroups = rank % 2 === 1 ? groupLetters : [...groupLetters].reverse();
    for (const letter of orderedGroups) {
      seeded.push(label(rank, letter));
    }
  }
  return seeded;
}

export function generateGroupsKnockout(
  teams,
  { groupCount = 2, advancePerGroup = 2, doubleRound = false, formatSlot } = {},
) {
  if (!Array.isArray(teams) || teams.length < 4 || teams.length > MAX_TEAMS) {
    throw new RangeError(`Groups + knockout requires between 4 and ${MAX_TEAMS} teams`);
  }

  const safeGroups = Math.max(2, Math.min(groupCount, Math.floor(teams.length / 2), 16));
  const letters = getGroupLetters(safeGroups);
  const buckets = letters.map((letter) => ({ letter, teams: [] }));

  teams.forEach((team, index) => {
    buckets[index % safeGroups].teams.push(team);
  });

  const minGroupSize = Math.min(...buckets.map((g) => g.teams.length));
  const safeAdvance = Math.max(1, Math.min(advancePerGroup, minGroupSize));

  const groups = buckets.map((bucket) => {
    const rr = generateRoundRobin(bucket.teams, {
      doubleRound,
      idPrefix: `g${bucket.letter.toLowerCase()}`,
    });
    return {
      letter: bucket.letter,
      teams: bucket.teams,
      rounds: rr.rounds,
      totalMatches: rr.totalMatches,
      totalRounds: rr.totalRounds,
    };
  });

  const qualifiers = buildGroupKnockoutQualifiers(letters, safeAdvance, formatSlot);

  // If even number of groups with 2 advancing and power of 2 qualifiers, preserve exact cross-pair match order
  let knockout;
  if (safeAdvance === 2 && safeGroups % 2 === 0 && (qualifiers.length & (qualifiers.length - 1)) === 0) {
    const rounds = [];
    let slots = qualifiers.length;
    let roundIndex = 0;
    while (slots >= 2) {
      const matchCount = slots / 2;
      const matches = [];
      for (let i = 0; i < matchCount; i += 1) {
        matches.push({
          id: `gko-${roundIndex}-${i}`,
          seedHome: null,
          seedAway: null,
          home: roundIndex === 0 ? qualifiers[i * 2] : '',
          away: roundIndex === 0 ? qualifiers[i * 2 + 1] : '',
          isBye: false,
          homeScore: '',
          awayScore: '',
        });
      }
      rounds.push({
        number: roundIndex + 1,
        key: getKnockoutRoundKey(slots),
        slots,
        matches,
      });
      slots /= 2;
      roundIndex += 1;
    }
    knockout = {
      bracketSize: qualifiers.length,
      byesCount: 0,
      totalMatches: qualifiers.length - 1,
      totalRounds: rounds.length,
      rounds,
    };
  } else {
    knockout = generateKnockout(qualifiers, { shuffle: false, idPrefix: 'gko' });
  }

  const groupMatches = groups.reduce((sum, g) => sum + g.totalMatches, 0);
  const maxGroupRounds = Math.max(...groups.map((g) => g.totalRounds));

  return {
    groupCount: safeGroups,
    advancePerGroup: safeAdvance,
    groups,
    knockout,
    totalMatches: groupMatches + knockout.totalMatches,
    totalRounds: maxGroupRounds + knockout.totalRounds,
  };
}

export function computeStandings(teams, rounds, { winPts = 3, drawPts = 1, lossPts = 0 } = {}) {
  const table = new Map();
  teams.forEach((team, index) => {
    table.set(team, {
      team,
      order: index,
      pts: 0,
      played: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      gf: 0,
      ga: 0,
      gd: 0,
    });
  });

  for (const round of rounds) {
    for (const match of round.matches) {
      if (match.homeScore === '' || match.awayScore === '') continue;
      const hs = Number(match.homeScore);
      const as = Number(match.awayScore);
      if (!Number.isFinite(hs) || !Number.isFinite(as) || hs < 0 || as < 0) continue;

      const home = table.get(match.home);
      const away = table.get(match.away);
      if (!home || !away) continue;

      home.played += 1;
      away.played += 1;
      home.gf += hs;
      home.ga += as;
      away.gf += as;
      away.ga += hs;

      if (hs > as) {
        home.wins += 1;
        home.pts += winPts;
        away.losses += 1;
        away.pts += lossPts;
      } else if (as > hs) {
        away.wins += 1;
        away.pts += winPts;
        home.losses += 1;
        home.pts += lossPts;
      } else {
        home.draws += 1;
        away.draws += 1;
        home.pts += drawPts;
        away.pts += drawPts;
      }
    }
  }

  return [...table.values()]
    .map((row) => ({ ...row, gd: row.gf - row.ga }))
    .sort(
      (a, b) =>
        b.pts - a.pts ||
        b.wins - a.wins ||
        b.gd - a.gd ||
        b.gf - a.gf ||
        a.order - b.order,
    );
}

export function formatWhatsAppText(state, labels) {
  const lines = [];
  const title = (state.title || labels.defaultTitle).trim();
  lines.push(`*${title.toUpperCase()}*`);
  lines.push(`${labels.counter(state.totalMatches, state.totalRounds)}`);
  lines.push('');

  if (state.format === 'league') {
    for (const round of state.rounds) {
      lines.push(`*${labels.round(round.number, round.leg)}*`);
      for (const m of round.matches) {
        const hasScore = m.homeScore !== '' && m.awayScore !== '';
        lines.push(hasScore ? `${m.home} ${m.homeScore} x ${m.awayScore} ${m.away}` : `${m.home} x ${m.away}`);
      }
      if (round.bye) lines.push(`_${labels.bye}: ${round.bye}_`);
      lines.push('');
    }
    const standings = computeStandings(state.teams, state.rounds);
    if (standings.some((r) => r.played > 0)) {
      lines.push(`*${labels.standingsTitle}*`);
      standings.forEach((r, i) => {
        const sg = r.gd > 0 ? `+${r.gd}` : String(r.gd);
        lines.push(`${i + 1}. ${r.team} — ${r.pts} ${labels.ptsShort} (${r.played}${labels.playedShort}, ${r.wins}${labels.winShort}, ${labels.gdShort} ${sg})`);
      });
      lines.push('');
    }
  } else if (state.format === 'knockout') {
    for (const round of state.rounds) {
      lines.push(`*${labels.koRound[round.key] || round.key}*`);
      for (const m of round.matches) {
        if (m.isBye) {
          lines.push(`${m.home || m.away} (${labels.bye})`);
        } else {
          const h = m.home || labels.tbd;
          const a = m.away || labels.tbd;
          const hasScore = m.homeScore !== '' && m.awayScore !== '';
          lines.push(hasScore ? `${h} ${m.homeScore} x ${m.awayScore} ${a}` : `${h} x ${a}`);
        }
      }
      lines.push('');
    }
  } else if (state.format === 'groups') {
    for (const group of state.groups) {
      lines.push(`*${labels.group(group.letter)}*`);
      for (const round of group.rounds) {
        lines.push(`${labels.round(round.number, round.leg)}:`);
        for (const m of round.matches) {
          const hasScore = m.homeScore !== '' && m.awayScore !== '';
          lines.push(hasScore ? `• ${m.home} ${m.homeScore} x ${m.awayScore} ${m.away}` : `• ${m.home} x ${m.away}`);
        }
        if (round.bye) lines.push(`  _${labels.bye}: ${round.bye}_`);
      }
      const standings = computeStandings(group.teams, group.rounds);
      if (standings.some((r) => r.played > 0)) {
        standings.forEach((r, i) => {
          const sg = r.gd > 0 ? `+${r.gd}` : String(r.gd);
          lines.push(`${i + 1}. ${r.team} — ${r.pts} ${labels.ptsShort} (${labels.gdShort} ${sg})`);
        });
      }
      lines.push('');
    }
    lines.push(`*${labels.knockoutStage}*`);
    for (const round of state.knockout.rounds) {
      lines.push(`*${labels.koRound[round.key] || round.key}*`);
      for (const m of round.matches) {
        if (m.isBye) {
          lines.push(`${m.home || m.away} (${labels.bye})`);
        } else {
          const h = m.home || labels.tbd;
          const a = m.away || labels.tbd;
          const hasScore = m.homeScore !== '' && m.awayScore !== '';
          lines.push(hasScore ? `${h} ${m.homeScore} x ${m.awayScore} ${a}` : `${h} x ${a}`);
        }
      }
      lines.push('');
    }
  }

  lines.push(labels.footerCredit);
  return lines.join('\n').trim();
}
