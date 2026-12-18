(() => {
  const root = (window.PranchetaGerador = window.PranchetaGerador || {})

  const SUPER8_SCHEDULE = [
    [[0, 1, 2, 3], [4, 5, 6, 7]],
    [[0, 2, 4, 6], [1, 3, 5, 7]],
    [[0, 3, 4, 7], [1, 2, 5, 6]],
    [[0, 4, 1, 5], [2, 6, 3, 7]],
    [[0, 5, 2, 7], [1, 4, 3, 6]],
    [[0, 6, 3, 5], [1, 7, 2, 4]],
    [[0, 7, 1, 6], [2, 5, 3, 4]],
  ]

  const shuffleList = (items) => {
    const copy = [...items]
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[copy[i], copy[j]] = [copy[j], copy[i]]
    }
    return copy
  }

  const generateLeagueRounds = (participants, twoLegs) => {
    const list = participants.length % 2 === 0 ? [...participants] : [...participants, null]
    const total = list.length
    const roundsCount = total - 1
    const half = total / 2
    const rotating = list.slice(1)
    const firstLeg = []
    let matchId = 1

    for (let r = 0; r < roundsCount; r += 1) {
      const roundList = [list[0], ...rotating]
      const matches = []
      for (let i = 0; i < half; i += 1) {
        const a = roundList[i]
        const b = roundList[total - 1 - i]
        if (a === null || b === null) continue
        const flip = i === 0 && r % 2 === 1
        matches.push({
          id: `m-${matchId++}`,
          home: flip ? b : a,
          away: flip ? a : b,
          homeScore: '',
          awayScore: '',
        })
      }
      firstLeg.push({ number: r + 1, label: `Rodada ${r + 1}`, matches })
      rotating.unshift(rotating.pop())
    }

    if (!twoLegs) return firstLeg

    const secondLeg = firstLeg.map((round, index) => ({
      number: roundsCount + index + 1,
      label: `Rodada ${roundsCount + index + 1} (Volta)`,
      matches: round.matches.map((match) => ({
        id: `m-${matchId++}`,
        home: match.away,
        away: match.home,
        homeScore: '',
        awayScore: '',
      })),
    }))

    return [...firstLeg, ...secondLeg]
  }

  const nextPowerOfTwo = (n) => {
    let size = 4
    while (size < n && size < 16) size *= 2
    return size
  }

  const knockoutRoundLabel = (slots) => {
    if (slots === 2) return 'Final'
    if (slots === 4) return 'Semifinais'
    if (slots === 8) return 'Quartas de Final'
    return 'Oitavas de Final'
  }

  const matchWinner = (match) => {
    if (match.home === 'BYE' && match.away && match.away !== 'BYE') return match.away
    if (match.away === 'BYE' && match.home && match.home !== 'BYE') return match.home
    if (match.homeScore === '' || match.awayScore === '') return ''
    const h = Number(match.homeScore)
    const a = Number(match.awayScore)
    if (!Number.isFinite(h) || !Number.isFinite(a) || h === a) return ''
    return h > a ? match.home : match.away
  }

  const propagateKnockout = (rounds) => {
    const next = rounds.map((round) => ({
      ...round,
      matches: round.matches.map((match) => ({ ...match })),
    }))

    for (let r = 0; r < next.length - 1; r += 1) {
      const currentMatches = next[r].matches
      const targetMatches = next[r + 1].matches
      for (let i = 0; i < targetMatches.length; i += 1) {
        const prevHome = matchWinner(currentMatches[i * 2])
        const prevAway = matchWinner(currentMatches[i * 2 + 1])
        const target = targetMatches[i]
        if (target.home !== prevHome || target.away !== prevAway) {
          target.home = prevHome
          target.away = prevAway
          target.homeScore = ''
          target.awayScore = ''
        }
      }
    }

    return next
  }

  const generateKnockoutRounds = (participants) => {
    const size = nextPowerOfTwo(participants.length)
    const byes = size - participants.length
    const seeded = []
    let cursor = 0
    for (let i = 0; i < byes; i += 1) {
      seeded.push(participants[cursor++], 'BYE')
    }
    while (cursor < participants.length) {
      seeded.push(participants[cursor++])
    }

    const rounds = []
    let slots = size
    let roundIndex = 0

    while (slots >= 2) {
      const count = slots / 2
      const matches = []
      for (let i = 0; i < count; i += 1) {
        const home = roundIndex === 0 ? seeded[i * 2] : ''
        const away = roundIndex === 0 ? seeded[i * 2 + 1] : ''
        matches.push({
          id: `k-${roundIndex}-${i}`,
          home,
          away,
          homeScore: '',
          awayScore: '',
        })
      }
      rounds.push({ number: roundIndex + 1, label: knockoutRoundLabel(slots), matches })
      slots /= 2
      roundIndex += 1
    }

    return propagateKnockout(rounds)
  }

  const generateSuper8Rounds = (participants) => {
    const players = participants.slice(0, 8)
    while (players.length < 8) players.push(`Jogador ${players.length + 1}`)
    return SUPER8_SCHEDULE.map((courts, rIndex) => ({
      number: rIndex + 1,
      label: `Rodada ${rIndex + 1}`,
      matches: courts.map((indices, cIndex) => ({
        id: `s8-${rIndex}-${cIndex}`,
        court: `Quadra ${cIndex + 1}`,
        homePair: [players[indices[0]], players[indices[1]]],
        awayPair: [players[indices[2]], players[indices[3]]],
        home: `${players[indices[0]]} / ${players[indices[1]]}`,
        away: `${players[indices[2]]} / ${players[indices[3]]}`,
        homeScore: '',
        awayScore: '',
      })),
    }))
  }

  const computeLeagueStandings = (participants, rounds, sport) => {
    const map = new Map()
    participants.forEach((name) => {
      map.set(name, { name, pts: 0, played: 0, wins: 0, draws: 0, losses: 0, gf: 0, ga: 0, gd: 0 })
    })

    rounds.forEach((round) => {
      round.matches.forEach((match) => {
        if (match.homeScore === '' || match.awayScore === '') return
        const hs = Number(match.homeScore)
        const as = Number(match.awayScore)
        if (!Number.isFinite(hs) || !Number.isFinite(as)) return
        const home = map.get(match.home)
        const away = map.get(match.away)
        if (!home || !away) return

        home.played += 1
        away.played += 1
        home.gf += hs
        home.ga += as
        away.gf += as
        away.ga += hs

        if (hs > as) {
          home.wins += 1
          home.pts += sport.points.win
          away.losses += 1
          away.pts += sport.points.loss
        } else if (as > hs) {
          away.wins += 1
          away.pts += sport.points.win
          home.losses += 1
          home.pts += sport.points.loss
        } else if (sport.allowDraw) {
          home.draws += 1
          away.draws += 1
          home.pts += sport.points.draw
          away.pts += sport.points.draw
        }
      })
    })

    return [...map.values()]
      .map((row) => ({ ...row, gd: row.gf - row.ga }))
      .sort((a, b) => b.pts - a.pts || b.wins - a.wins || b.gd - a.gd || b.gf - a.gf || a.name.localeCompare(b.name))
  }

  const computeSuper8Standings = (participants, rounds) => {
    const players = participants.slice(0, 8)
    const map = new Map()
    players.forEach((name) => {
      map.set(name, { name, pts: 0, played: 0, wins: 0, losses: 0, gf: 0, ga: 0, gd: 0 })
    })

    rounds.forEach((round) => {
      round.matches.forEach((match) => {
        if (match.homeScore === '' || match.awayScore === '') return
        const hs = Number(match.homeScore)
        const as = Number(match.awayScore)
        if (!Number.isFinite(hs) || !Number.isFinite(as)) return

        const applySide = (pair, own, opp) => {
          pair.forEach((playerName) => {
            const row = map.get(playerName)
            if (!row) return
            row.played += 1
            row.gf += own
            row.ga += opp
            row.pts += own
            if (own > opp) row.wins += 1
            else if (opp > own) row.losses += 1
          })
        }

        applySide(match.homePair, hs, as)
        applySide(match.awayPair, as, hs)
      })
    })

    return [...map.values()]
      .map((row) => ({ ...row, gd: row.gf - row.ga }))
      .sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.wins - a.wins || a.name.localeCompare(b.name))
  }

  root.engine = {
    shuffleList,
    generateLeagueRounds,
    generateKnockoutRounds,
    generateSuper8Rounds,
    matchWinner,
    propagateKnockout,
    computeLeagueStandings,
    computeSuper8Standings,
  }
})()
