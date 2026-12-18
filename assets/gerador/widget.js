(() => {
  const { FORMATS, getSport, engine } = window.PranchetaGerador

  const esc = (value) =>
    String(value ?? '').replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch])

  const parseParticipants = (raw) =>
    raw
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 20)

  const buildRounds = (format, participants, twoLegs) => {
    if (format === 'knockout') return engine.generateKnockoutRounds(participants)
    if (format === 'super8') return engine.generateSuper8Rounds(participants)
    return engine.generateLeagueRounds(participants, twoLegs)
  }

  const mountWidget = (container) => {
    const sport = getSport(container.dataset.sport)
    const defaultFormat = container.dataset.format && FORMATS[container.dataset.format] ? container.dataset.format : sport.defaultFormat
    const storageKey = `prancheta.blog.gerador.${sport.id}.v1`

    const initialParticipants = (format) => (format === 'super8' ? [...sport.super8Samples] : [...sport.samples])

    const createDefaultState = (format = defaultFormat) => {
      const participants = initialParticipants(format)
      return {
        title: container.dataset.title || `Torneio de ${sport.name}`,
        format,
        twoLegs: false,
        participants,
        rounds: buildRounds(format, participants, false),
        activeTab: 'matches',
      }
    }

    const loadState = () => {
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || 'null')
        if (saved && Array.isArray(saved.rounds) && Array.isArray(saved.participants)) return saved
      } catch {
        return createDefaultState()
      }
      return createDefaultState()
    }

    let state = loadState()

    const saveState = () => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(state))
      } catch {
        return
      }
    }

    container.classList.add('pg-widget')
    container.innerHTML = `
      <div class="pg-head">
        <h3>Gerador de tabela · ${esc(sport.name)}</h3>
        <span class="pg-pill">Placar ao vivo + PNG grátis</span>
      </div>
      <div class="pg-setup">
        <div class="pg-form-grid">
          <div class="pg-field">
            <label>Nome do campeonato</label>
            <input type="text" data-role="title" maxlength="60" />
          </div>
          <div class="pg-field">
            <label>Formato</label>
            <select data-role="format"></select>
          </div>
          <div class="pg-field pg-field-full">
            <label data-role="participants-label"></label>
            <textarea data-role="participants" spellcheck="false"></textarea>
            <span class="pg-hint" data-role="hint"></span>
          </div>
        </div>
        <label class="pg-check" data-role="two-legs-wrap"><input type="checkbox" data-role="two-legs" /> Ida e volta (2 turnos)</label>
        <div class="pg-actions">
          <button type="button" class="pg-btn pg-btn-primary" data-action="generate">Gerar tabela</button>
          <button type="button" class="pg-btn" data-action="shuffle">Sortear ordem</button>
          <button type="button" class="pg-btn" data-action="reset">Restaurar exemplo</button>
        </div>
      </div>
      <div class="pg-bar">
        <div class="pg-tabs" role="tablist">
          <button type="button" class="pg-tab" data-tab="matches" aria-selected="true">Jogos</button>
          <button type="button" class="pg-tab" data-tab="standings" aria-selected="false">Classificação</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px">
          <button type="button" class="pg-btn pg-btn-primary" data-action="png">Baixar imagem (WhatsApp)</button>
          <button type="button" class="pg-btn" data-action="print">Imprimir / PDF</button>
        </div>
      </div>
      <div data-role="champion"></div>
      <div data-role="board"></div>
      <div class="pg-status" data-role="status" aria-live="polite"></div>
    `

    const q = (role) => container.querySelector(`[data-role="${role}"]`)
    const setStatus = (msg) => {
      q('status').textContent = msg
    }

    const renderForm = () => {
      q('title').value = state.title
      q('format').innerHTML = sport.formats
        .map((fid) => `<option value="${fid}" ${fid === state.format ? 'selected' : ''}>${esc(FORMATS[fid].label)}</option>`)
        .join('')
      q('two-legs-wrap').style.display = state.format === 'league' ? 'inline-flex' : 'none'
      q('two-legs').checked = Boolean(state.twoLegs)
      q('participants').value = state.participants.join('\n')
      q('participants-label').textContent = state.format === 'super8' ? '8 jogadores (um por linha)' : 'Times ou duplas (um por linha)'
      q('hint').textContent =
        state.format === 'super8'
          ? 'Super 8: exatamente 8 jogadores em 7 rodadas (todos fazem dupla entre si).'
          : state.format === 'knockout'
            ? 'De 3 a 16 participantes. O sistema distribui folgas (BYE) automaticamente.'
            : `De 3 a 20 participantes · Vitória: ${sport.points.win} pts${sport.allowDraw ? ` · Empate: ${sport.points.draw} pt` : ' · Sem empate'}.`
    }

    const renderTabs = () => {
      const matchesTab = container.querySelector('[data-tab="matches"]')
      const standingsTab = container.querySelector('[data-tab="standings"]')
      if (state.format === 'knockout') {
        state.activeTab = 'matches'
        standingsTab.style.display = 'none'
        matchesTab.textContent = 'Chaveamento'
      } else {
        standingsTab.style.display = ''
        matchesTab.textContent = 'Jogos'
        standingsTab.textContent = state.format === 'super8' ? 'Ranking' : 'Classificação'
      }
      container.querySelectorAll('.pg-tab').forEach((btn) => {
        btn.setAttribute('aria-selected', String(btn.dataset.tab === state.activeTab))
      })
    }

    const renderChampion = () => {
      const slot = q('champion')
      if (state.format === 'knockout') {
        const finalRound = state.rounds[state.rounds.length - 1]
        const winner = finalRound ? engine.matchWinner(finalRound.matches[0]) : ''
        slot.innerHTML = winner ? `<div class="pg-champion"><span>Campeão</span><strong>🏆 ${esc(winner)}</strong></div>` : ''
        return
      }
      const total = state.rounds.reduce((sum, round) => sum + round.matches.length, 0)
      const done = state.rounds.reduce(
        (sum, round) => sum + round.matches.filter((m) => m.homeScore !== '' && m.awayScore !== '').length,
        0,
      )
      if (total > 0 && done === total) {
        const rows =
          state.format === 'super8'
            ? engine.computeSuper8Standings(state.participants, state.rounds)
            : engine.computeLeagueStandings(state.participants, state.rounds, sport)
        if (rows[0]) {
          slot.innerHTML = `<div class="pg-champion"><span>Torneio finalizado (${done}/${total} jogos)</span><strong>🏆 ${esc(rows[0].name)}</strong></div>`
          return
        }
      }
      slot.innerHTML = ''
    }

    const updateScore = (matchId, side, value) => {
      const clean = value === '' ? '' : String(Math.max(0, Math.min(999, parseInt(value, 10) || 0)))
      state.rounds.forEach((round) => {
        round.matches.forEach((match) => {
          if (match.id !== matchId) return
          if (side === 'home') match.homeScore = clean
          else match.awayScore = clean
        })
      })
      if (state.format === 'knockout') {
        state.rounds = engine.propagateKnockout(state.rounds)
      }
      saveState()
      renderChampion()
      if (state.format === 'knockout') renderBoard()
    }

    const renderMatches = () =>
      `<div class="pg-rounds">${state.rounds
        .map(
          (round) => `
          <div class="pg-round">
            <div class="pg-round-head"><span>${esc(round.label)}</span><span>${round.matches.length} jogos</span></div>
            ${round.matches
              .map((match) => {
                const hs = match.homeScore === '' ? null : Number(match.homeScore)
                const as = match.awayScore === '' ? null : Number(match.awayScore)
                const homeWin = hs !== null && as !== null && hs > as
                const awayWin = hs !== null && as !== null && as > hs
                return `
                  <div class="pg-match">
                    ${match.court ? `<span class="pg-court">${esc(match.court)}</span>` : ''}
                    <span class="pg-home ${homeWin ? 'pg-win' : ''}">${esc(match.home)}</span>
                    <input class="pg-score" type="number" min="0" max="999" inputmode="numeric" data-match="${match.id}" data-side="home" value="${esc(match.homeScore)}" aria-label="Placar ${esc(match.home)}" />
                    <span class="pg-x">×</span>
                    <input class="pg-score" type="number" min="0" max="999" inputmode="numeric" data-match="${match.id}" data-side="away" value="${esc(match.awayScore)}" aria-label="Placar ${esc(match.away)}" />
                    <span class="pg-away ${awayWin ? 'pg-win' : ''}">${esc(match.away)}</span>
                  </div>`
              })
              .join('')}
          </div>`,
        )
        .join('')}</div>`

    const renderKnockout = () =>
      `<div class="pg-bracket">${state.rounds
        .map(
          (round) => `
          <div class="pg-bcol">
            <div class="pg-btitle">${esc(round.label)}</div>
            <div class="pg-bmatches">
              ${round.matches
                .map((match) => {
                  const winner = engine.matchWinner(match)
                  const ready = match.home && match.away && match.home !== 'BYE' && match.away !== 'BYE'
                  return `
                    <div class="pg-bmatch">
                      <div class="pg-bside ${winner && winner === match.home ? 'is-winner' : ''}">
                        <span class="pg-bname ${!match.home ? 'is-empty' : ''}">${esc(match.home || 'A definir')}</span>
                        <input class="pg-score" type="number" min="0" max="999" inputmode="numeric" data-match="${match.id}" data-side="home" value="${esc(match.homeScore)}" ${ready ? '' : 'disabled'} />
                      </div>
                      <div class="pg-bside ${winner && winner === match.away ? 'is-winner' : ''}">
                        <span class="pg-bname ${!match.away ? 'is-empty' : ''}">${esc(match.away || 'A definir')}</span>
                        <input class="pg-score" type="number" min="0" max="999" inputmode="numeric" data-match="${match.id}" data-side="away" value="${esc(match.awayScore)}" ${ready ? '' : 'disabled'} />
                      </div>
                    </div>`
                })
                .join('')}
            </div>
          </div>`,
        )
        .join('')}</div>`

    const renderStandings = () => {
      if (state.format === 'super8') {
        const rows = engine.computeSuper8Standings(state.participants, state.rounds)
        return `
          <div class="pg-table-wrap">
            <table class="pg-table">
              <thead><tr><th>#</th><th>Jogador</th><th>${esc(sport.unit)}</th><th>J</th><th>V</th><th>Saldo</th></tr></thead>
              <tbody>
                ${rows
                  .map(
                    (row, i) => `
                    <tr>
                      <td>${i + 1}º</td>
                      <td>${esc(row.name)}</td>
                      <td class="pg-pts">${row.pts}</td>
                      <td>${row.played}</td>
                      <td>${row.wins}</td>
                      <td>${row.gd > 0 ? `+${row.gd}` : row.gd}</td>
                    </tr>`,
                  )
                  .join('')}
              </tbody>
            </table>
          </div>`
      }
      const rows = engine.computeLeagueStandings(state.participants, state.rounds, sport)
      return `
        <div class="pg-table-wrap">
          <table class="pg-table">
            <thead>
              <tr>
                <th>#</th><th>Participante</th><th>PTS</th><th>J</th><th>V</th>
                ${sport.allowDraw ? '<th>E</th>' : ''}<th>D</th><th>${esc(sport.unitShort)}P</th><th>${esc(sport.unitShort)}C</th><th>S</th>
              </tr>
            </thead>
            <tbody>
              ${rows
                .map(
                  (row, i) => `
                  <tr>
                    <td>${i + 1}º</td>
                    <td>${esc(row.name)}</td>
                    <td class="pg-pts">${row.pts}</td>
                    <td>${row.played}</td>
                    <td>${row.wins}</td>
                    ${sport.allowDraw ? `<td>${row.draws}</td>` : ''}
                    <td>${row.losses}</td>
                    <td>${row.gf}</td>
                    <td>${row.ga}</td>
                    <td>${row.gd > 0 ? `+${row.gd}` : row.gd}</td>
                  </tr>`,
                )
                .join('')}
            </tbody>
          </table>
        </div>`
    }

    const renderBoard = () => {
      const board = q('board')
      if (state.format === 'knockout') board.innerHTML = renderKnockout()
      else if (state.activeTab === 'standings') board.innerHTML = renderStandings()
      else board.innerHTML = renderMatches()

      board.querySelectorAll('.pg-score').forEach((input) => {
        input.addEventListener('change', () => {
          updateScore(input.dataset.match, input.dataset.side, input.value)
        })
      })
    }

    const exportPng = () => {
      const canvas = document.createElement('canvas')
      const width = 1080
      const isKnockout = state.format === 'knockout'
      const rows = isKnockout
        ? []
        : state.format === 'super8'
          ? engine.computeSuper8Standings(state.participants, state.rounds)
          : engine.computeLeagueStandings(state.participants, state.rounds, sport)

      const contentHeight = isKnockout ? 720 : Math.max(460, 210 + rows.length * 54)
      const height = contentHeight + 170
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')

      ctx.fillStyle = '#f4efe0'
      ctx.fillRect(0, 0, width, height)
      ctx.fillStyle = '#0b2a3c'
      ctx.fillRect(0, 0, width, 150)
      ctx.fillStyle = '#ffc400'
      ctx.fillRect(0, 144, width, 6)

      ctx.fillStyle = '#ffe27a'
      ctx.font = '700 22px system-ui, sans-serif'
      ctx.fillText(`${sport.name.toUpperCase()} · ${FORMATS[state.format].label.toUpperCase()}`, 48, 52)
      ctx.fillStyle = '#fbf6e6'
      ctx.font = '700 44px Oswald, Impact, sans-serif'
      ctx.fillText(state.title.toUpperCase(), 48, 108)

      if (isKnockout) {
        let x = 48
        const colW = Math.floor((width - 96 - (state.rounds.length - 1) * 24) / state.rounds.length)
        state.rounds.forEach((round) => {
          ctx.fillStyle = '#0b2a3c'
          ctx.font = '700 22px Oswald, sans-serif'
          ctx.fillText(round.label.toUpperCase(), x, 204)
          const step = Math.floor((contentHeight - 100) / Math.max(1, round.matches.length))
          round.matches.forEach((match, idx) => {
            const y = 228 + idx * step
            ctx.fillStyle = '#ffffff'
            ctx.strokeStyle = '#04131c'
            ctx.lineWidth = 3
            ctx.fillRect(x, y, colW, 84)
            ctx.strokeRect(x, y, colW, 84)
            ctx.fillStyle = '#1c2630'
            ctx.font = '600 20px system-ui, sans-serif'
            ctx.fillText((match.home || 'A definir').slice(0, 18), x + 12, y + 32)
            ctx.fillText((match.away || 'A definir').slice(0, 18), x + 12, y + 68)
            ctx.fillStyle = '#0b2a3c'
            ctx.font = '700 22px Oswald, sans-serif'
            ctx.fillText(String(match.homeScore || '-'), x + colW - 32, y + 33)
            ctx.fillText(String(match.awayScore || '-'), x + colW - 32, y + 69)
          })
          x += colW + 24
        })
      } else {
        const startY = 192
        ctx.fillStyle = '#0b2a3c'
        ctx.fillRect(48, startY, width - 96, 48)
        ctx.fillStyle = '#fbf6e6'
        ctx.font = '700 22px Oswald, sans-serif'
        ctx.fillText('#', 66, startY + 32)
        ctx.fillText(state.format === 'super8' ? 'JOGADOR' : 'PARTICIPANTE', 130, startY + 32)
        ctx.fillText(state.format === 'super8' ? sport.unit.toUpperCase() : 'PTS', 670, startY + 32)
        ctx.fillText('J', 770, startY + 32)
        ctx.fillText('V', 845, startY + 32)
        ctx.fillText('SALDO', 920, startY + 32)

        rows.forEach((row, index) => {
          const y = startY + 48 + index * 52
          ctx.fillStyle = index === 0 ? '#fff4bd' : index % 2 === 0 ? '#ffffff' : '#fbf6e6'
          ctx.fillRect(48, y, width - 96, 52)
          ctx.strokeStyle = 'rgba(4, 19, 28, 0.14)'
          ctx.lineWidth = 1
          ctx.strokeRect(48, y, width - 96, 52)
          ctx.fillStyle = '#1c2630'
          ctx.font = index === 0 ? '700 24px system-ui, sans-serif' : '600 22px system-ui, sans-serif'
          ctx.fillText(`${index + 1}º`, 64, y + 34)
          ctx.fillText(row.name.slice(0, 28), 130, y + 34)
          ctx.fillStyle = '#0b2a3c'
          ctx.font = '700 24px Oswald, sans-serif'
          ctx.fillText(String(row.pts), 674, y + 34)
          ctx.fillText(String(row.played), 772, y + 34)
          ctx.fillText(String(row.wins), 847, y + 34)
          ctx.fillText(row.gd > 0 ? `+${row.gd}` : String(row.gd), 926, y + 34)
        })
      }

      ctx.fillStyle = '#0b2a3c'
      ctx.fillRect(0, height - 66, width, 66)
      ctx.fillStyle = '#ffe27a'
      ctx.font = '700 22px system-ui, sans-serif'
      ctx.fillText('Criado grátis em prancheta.cloud · Prancheta Apps', 48, height - 25)

      const link = document.createElement('a')
      link.download = `tabela-${sport.id}-prancheta.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
      setStatus('Imagem PNG baixada — pronta para mandar no WhatsApp.')
    }

    const regenerate = (shuffle) => {
      const nextFormat = q('format').value
      const rawList = parseParticipants(q('participants').value)
      const minNeeded = nextFormat === 'super8' ? 8 : 3
      if (rawList.length < minNeeded) {
        setStatus(nextFormat === 'super8' ? 'Informe 8 jogadores para o Super 8.' : 'Informe pelo menos 3 participantes.')
        return
      }
      const list = shuffle ? engine.shuffleList(rawList) : rawList
      state.title = q('title').value.trim() || `Torneio de ${sport.name}`
      state.format = nextFormat
      state.twoLegs = q('two-legs').checked
      state.participants = nextFormat === 'super8' ? list.slice(0, 8) : list
      state.rounds = buildRounds(state.format, state.participants, state.twoLegs)
      saveState()
      renderAll()
      setStatus(shuffle ? 'Ordem sorteada e tabela gerada.' : 'Tabela gerada com sucesso.')
    }

    const renderAll = () => {
      renderForm()
      renderTabs()
      renderChampion()
      renderBoard()
    }

    q('format').addEventListener('change', () => {
      const nextFormat = q('format').value
      const current = parseParticipants(q('participants').value)
      state.format = nextFormat
      if (nextFormat === 'super8' && current.length !== 8) {
        state.participants = [...sport.super8Samples]
      }
      state.rounds = buildRounds(state.format, state.participants, state.twoLegs)
      saveState()
      renderAll()
    })

    q('two-legs').addEventListener('change', () => {
      state.twoLegs = q('two-legs').checked
      state.rounds = buildRounds(state.format, state.participants, state.twoLegs)
      saveState()
      renderAll()
    })

    q('title').addEventListener('input', () => {
      state.title = q('title').value.trim() || `Torneio de ${sport.name}`
      saveState()
    })

    container.querySelector('[data-action="generate"]').addEventListener('click', () => regenerate(false))
    container.querySelector('[data-action="shuffle"]').addEventListener('click', () => regenerate(true))
    container.querySelector('[data-action="reset"]').addEventListener('click', () => {
      state = createDefaultState(state.format)
      saveState()
      renderAll()
      setStatus('Exemplo restaurado.')
    })

    container.querySelectorAll('.pg-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeTab = btn.dataset.tab
        saveState()
        renderTabs()
        renderBoard()
      })
    })

    container.querySelector('[data-action="png"]').addEventListener('click', exportPng)
    container.querySelector('[data-action="print"]').addEventListener('click', () => {
      document.body.classList.add('pg-printing')
      window.print()
    })
    window.addEventListener('afterprint', () => document.body.classList.remove('pg-printing'))

    renderAll()
  }

  document.querySelectorAll('[data-prancheta-gerador]').forEach(mountWidget)
})()
