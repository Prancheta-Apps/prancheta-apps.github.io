import {
  parseTeams,
  shuffleArray,
  generateRoundRobin,
  generateKnockout,
  propagateKnockout,
  generateGroupsKnockout,
  computeStandings,
  getKnockoutWinner,
  formatWhatsAppText,
} from './logic.mjs';

const esc = (v) =>
  String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const APPS = {
  futebol: {
    icon: 'tabela-de-futebol.png',
    playId: 'com.prancheta.tabeladefutebol',
    iosId: '6841417165',
    campaign: 'gerador_futebol',
    text: {
      pt: ['Futebol', 'Tabela de Futebol', 'Campeonatos no celular com artilharia, cartões, grupos, mata-mata, imagem pro WhatsApp e PDF.'],
      en: ['Soccer / Football', 'Football Table', 'Manage leagues, brackets, groups, top scorers, shareable cards and instant PDFs on your phone.'],
      es: ['Fútbol', 'Tabla de Fútbol', 'Arma ligas, eliminatorias, grupos, goleadores, imágenes para WhatsApp y PDF desde el celular.'],
    },
  },
  volei: {
    icon: 'tabela-de-volei.png',
    playId: 'com.prancheta.tabeladevolei',
    iosId: null,
    campaign: 'gerador_volei',
    text: {
      pt: ['Vôlei', 'Tabela de Vôlei', 'Vôlei de quadra, praia e futevôlei: sets com tie-break, pontuação FIVB 3-2-1, Rei da Praia e PDF.'],
      en: ['Volleyball', 'Volleyball Tournament', 'Indoor, beach volleyball and footvolley: set scores with tie-break, FIVB standings and PDF.'],
      es: ['Vóley', 'Torneo de Vóley', 'Vóley, vóley playa y futvóley: marcador por sets con tie-break, tabla FIVB y PDF.'],
    },
  },
  beach: {
    icon: 'tabela-de-beach-tennis.png',
    playId: 'com.prancheta.tabeladebeachtennis',
    iosId: '6845692726',
    campaign: 'gerador_beach',
    text: {
      pt: ['Beach Tennis', 'Tabela de Beach Tennis', 'Super 8 (5 a 20 jogadores), Rei da Quadra e duplas: placar em games, tie-break e imagem pro grupo.'],
      en: ['Beach Tennis', 'Beach Tennis Table', 'Super 8 (5 to 20 players), King of the Court and doubles: game scores, tie-break and WhatsApp cards.'],
      es: ['Beach Tennis', 'Tabla de Beach Tennis', 'Super 8 (5 a 20 jugadores), Rey de la Cancha y dobles: marcador en juegos, tie-break e imagen.'],
    },
  },
  padel: {
    icon: 'tabela-de-padel.png',
    playId: 'com.prancheta.tabeladepadel',
    iosId: '6847098635',
    campaign: 'gerador_padel',
    text: {
      pt: ['Padel', 'Tabela de Padel', 'Americano, Mexicano (até 32), Pozo, grupos e mata-mata com placar em pontos ou sets.'],
      en: ['Padel', 'Padel Americano', 'Americano, Mexicano (up to 32), King of the Court (Pozo), pools and brackets with points or sets.'],
      es: ['Pádel', 'Pádel Americano', 'Americano, Mexicano (hasta 32), Pozo, grupos y eliminatorias con marcador en puntos o sets.'],
    },
  },
  pickleball: {
    icon: 'tabela-de-pickleball.png',
    playId: 'com.prancheta.tabeladepickleball',
    iosId: null,
    campaign: 'gerador_pickleball',
    text: {
      pt: ['Pickleball', 'Tabela de Pickleball', 'Simples, duplas e mistas: round robin com troca de parceiro, Mexicano, games até 11/15/21 e PDF.'],
      en: ['Pickleball', 'Pickleball Round Robin Maker', 'Singles, doubles and mixed: rotating-partner round robin, Mexicano, games to 11/15/21 and PDF.'],
      es: ['Pickleball', 'Torneo de Pickleball', 'Individuales, dobles y mixtos: round robin rotativo, Mexicano, juegos a 11/15/21 y PDF.'],
    },
  },
};

const SPORT_KEYS = ['futebol', 'volei', 'beach', 'padel', 'pickleball'];

const I18N = {
  pt: {
    hl: 'pt-BR',
    storageKey: 'prancheta.gerador.pt.v1',
    defaultTitle: 'Meu Campeonato',
    titleLabel: 'Nome do campeonato',
    titlePlaceholder: 'Ex.: Copa dos Amigos 2026',
    formatLabel: 'Formato',
    formats: { league: 'Pontos corridos (round robin)', knockout: 'Mata-mata (chaveamento)', groups: 'Grupos + mata-mata' },
    doubleRoundLabel: 'Turno e returno (ida e volta)',
    shuffleDrawLabel: 'Sortear confrontos da chave',
    groupsCountLabel: 'Número de grupos',
    advanceLabel: 'Classificados por grupo',
    teamsLabel: 'Times ou duplas (um por linha, de 2 a 64)',
    teamsPlaceholder: 'Digite um time por linha...',
    teamCount: (n) => `${n} ${n === 1 ? 'time' : 'times'}`,
    btnExample: 'Exemplo (8 times)',
    btnShuffle: 'Sortear ordem',
    btnGenerate: 'Gerar tabela',
    btnNew: 'Novo campeonato',
    btnWhatsApp: 'Copiar para WhatsApp',
    btnPrint: 'Imprimir / PDF',
    errMinTeams: (min) => `Informe pelo menos ${min} times ou duplas (um por linha).`,
    msgGenerated: 'Tabela gerada e salva automaticamente neste navegador.',
    msgCopied: 'Texto copiado! Agora é só colar no WhatsApp.',
    msgCopyFail: 'Não foi possível copiar automaticamente.',
    msgReset: 'Campeonato limpo. Pronto para montar um novo.',
    msgShuffled: 'Ordem dos times sorteada.',
    msgExample: '8 times de exemplo preenchidos.',
    counter: (m, r) => `${m} ${m === 1 ? 'jogo' : 'jogos'} em ${r} ${r === 1 ? 'rodada' : 'rodadas'}`,
    howManyLinkText: 'Como calcular jogos e rodadas →',
    howManyHref: '../blog/quantos-jogos-tem-um-campeonato/',
    tiebreakerHref: '../blog/criterios-de-desempate-no-futebol/',
    tiebreakerNote: 'Desempate: P, V, SG, GP.',
    tiebreakerLinkText: 'Critérios de desempate →',
    roundsTitle: 'Jogos por rodada',
    standingsTitle: 'Classificação',
    bracketTitle: 'Chaveamento do mata-mata',
    knockoutStage: 'Fase final (mata-mata)',
    championLabel: 'Campeão',
    round: (n, leg) => (leg === 2 ? `Rodada ${n} · Returno` : `Rodada ${n}`),
    group: (l) => `Grupo ${l}`,
    formatSlot: (r, l) => `${r}º ${l}`,
    bye: 'Folga',
    byeBadge: 'BYE',
    tbd: 'A definir',
    scoreAria: (team) => `Placar de ${team}`,
    koRound: { final: 'Final', semifinal: 'Semifinais', quarterfinal: 'Quartas de final', round16: 'Oitavas de final', round32: '16 avos de final', round64: '32 avos de final' },
    cols: ['#', 'Time', 'P', 'J', 'V', 'E', 'D', 'GP', 'GC', 'SG'],
    ptsShort: 'pts',
    playedShort: 'J',
    winShort: 'V',
    gdShort: 'SG',
    footerCredit: 'Criado grátis em prancheta.cloud/gerador-de-tabela/',
    samples: ['Atlético Centro', 'União da Vila', 'Real Bairro', 'Estrela do Sul', 'Juventude FC', 'Brisa Esporte', 'Tigre Society', 'Nova Era'],
    convPhoneTitle: 'Leve para o celular',
    convPhoneDesc: 'Prefere gerenciar no bolso, gerar imagem pro grupo, artilharia e PDF automático? Escolha seu esporte:',
    convLiveTitle: 'Transmita a tabela ao vivo numa TV ou link',
    convLiveDesc: 'Lance o placar no app e a TV da arena e o celular dos jogadores atualizam na hora com o Prancheta Ao Vivo.',
    convLiveBtn: 'Conhecer o Prancheta Ao Vivo',
    convRegTitle: 'Vai cobrar inscrição?',
    convRegDesc: 'Crie a página de inscrição do seu torneio com vagas, lista de espera e Pix direto para você. Grátis até 16 inscritos.',
    convRegBtn: 'Criar página no Prancheta Inscrições',
    showReg: true,
  },
  en: {
    hl: 'en',
    storageKey: 'prancheta.gerador.en.v1',
    defaultTitle: 'My Tournament',
    titleLabel: 'Tournament name',
    titlePlaceholder: 'e.g. Weekend Cup 2026',
    formatLabel: 'Format',
    formats: { league: 'Round robin (league)', knockout: 'Knockout bracket', groups: 'Groups + knockout' },
    doubleRoundLabel: 'Double round robin (home & away)',
    shuffleDrawLabel: 'Randomize bracket draw',
    groupsCountLabel: 'Number of groups',
    advanceLabel: 'Teams advancing per group',
    teamsLabel: 'Teams or pairs (one per line, 2 to 64)',
    teamsPlaceholder: 'Enter one team per line...',
    teamCount: (n) => `${n} ${n === 1 ? 'team' : 'teams'}`,
    btnExample: 'Example (8 teams)',
    btnShuffle: 'Shuffle order',
    btnGenerate: 'Generate schedule',
    btnNew: 'New tournament',
    btnWhatsApp: 'Copy for WhatsApp',
    btnPrint: 'Print / PDF',
    errMinTeams: (min) => `Enter at least ${min} teams or pairs (one per line).`,
    msgGenerated: 'Schedule generated and saved automatically in your browser.',
    msgCopied: 'Schedule copied! Paste it into WhatsApp or group chat.',
    msgCopyFail: 'Could not copy automatically.',
    msgReset: 'Tournament cleared. Ready to start a new one.',
    msgShuffled: 'Team order shuffled.',
    msgExample: '8 sample teams filled in.',
    counter: (m, r) => `${m} ${m === 1 ? 'game' : 'games'} in ${r} ${r === 1 ? 'round' : 'rounds'}`,
    howManyLinkText: 'How many games in a tournament? →',
    howManyHref: '../blog/how-many-games-in-a-tournament/',
    tiebreakerHref: '../blog/soccer-tiebreaker-rules/',
    tiebreakerNote: 'Tiebreakers: Pts, W, GD, GF.',
    tiebreakerLinkText: 'Tiebreaker rules →',
    roundsTitle: 'Matches by round',
    standingsTitle: 'Standings',
    bracketTitle: 'Knockout bracket',
    knockoutStage: 'Knockout stage',
    championLabel: 'Champion',
    round: (n, leg) => (leg === 2 ? `Round ${n} · Return` : `Round ${n}`),
    group: (l) => `Group ${l}`,
    formatSlot: (r, l) => `${r === 1 ? '1st' : r === 2 ? '2nd' : r === 3 ? '3rd' : `${r}th`} ${l}`,
    bye: 'Bye',
    byeBadge: 'BYE',
    tbd: 'TBD',
    scoreAria: (team) => `Score for ${team}`,
    koRound: { final: 'Final', semifinal: 'Semifinals', quarterfinal: 'Quarterfinals', round16: 'Round of 16', round32: 'Round of 32', round64: 'Round of 64' },
    cols: ['#', 'Team', 'Pts', 'P', 'W', 'D', 'L', 'GF', 'GA', 'GD'],
    ptsShort: 'pts',
    playedShort: 'P',
    winShort: 'W',
    gdShort: 'GD',
    footerCredit: 'Created free at prancheta.cloud/en/tournament-generator/',
    samples: ['East End Utd', 'Riverside FC', 'Northside Athletic', 'Metro Rovers', 'Valley Wanderers', 'Harbor City', 'Summit FC', 'Park Rangers'],
    convPhoneTitle: 'Take it to your phone',
    convPhoneDesc: 'Want to manage scores on the field with shareable cards, stats and instant PDFs? Pick your sport:',
    convLiveTitle: 'Broadcast your table live on a TV or link',
    convLiveDesc: 'Enter scores in the app and the venue screen plus every player’s phone update in real time with Prancheta Live.',
    convLiveBtn: 'Explore Prancheta Live',
    showReg: false,
  },
  es: {
    hl: 'es',
    storageKey: 'prancheta.gerador.es.v1',
    defaultTitle: 'Mi Torneo',
    titleLabel: 'Nombre del torneo',
    titlePlaceholder: 'Ej.: Copa de Amigos 2026',
    formatLabel: 'Formato',
    formats: { league: 'Todos contra todos (liga)', knockout: 'Eliminación directa (llave)', groups: 'Grupos + eliminatorias' },
    doubleRoundLabel: 'Ida y vuelta (2 ruedas)',
    shuffleDrawLabel: 'Sortear cruces de la llave',
    groupsCountLabel: 'Cantidad de grupos',
    advanceLabel: 'Clasificados por grupo',
    teamsLabel: 'Equipos o parejas (uno por línea, de 2 a 64)',
    teamsPlaceholder: 'Escribe un equipo por línea...',
    teamCount: (n) => `${n} ${n === 1 ? 'equipo' : 'equipos'}`,
    btnExample: 'Ejemplo (8 equipos)',
    btnShuffle: 'Sortear orden',
    btnGenerate: 'Generar fixture',
    btnNew: 'Nuevo torneo',
    btnWhatsApp: 'Copiar para WhatsApp',
    btnPrint: 'Imprimir / PDF',
    errMinTeams: (min) => `Ingresa al menos ${min} equipos o parejas (uno por línea).`,
    msgGenerated: 'Fixture generado y guardado automáticamente en tu navegador.',
    msgCopied: '¡Texto copiado! Pégalo directo en WhatsApp.',
    msgCopyFail: 'No se pudo copiar automáticamente.',
    msgReset: 'Torneo borrado. Listo para armar uno nuevo.',
    msgShuffled: 'Orden de equipos sorteado.',
    msgExample: 'Se cargaron 8 equipos de ejemplo.',
    counter: (m, r) => `${m} ${m === 1 ? 'partido' : 'partidos'} en ${r} ${r === 1 ? 'fecha' : 'fechas'}`,
    howManyLinkText: '¿Cuántos partidos tiene un torneo? →',
    howManyHref: '../blog/cuantos-partidos-tiene-un-torneo/',
    tiebreakerHref: '../blog/criterios-de-desempate-en-futbol/',
    tiebreakerNote: 'Desempate: Pts, PG, DG, GF.',
    tiebreakerLinkText: 'Criterios de desempate →',
    roundsTitle: 'Partidos por fecha',
    standingsTitle: 'Tabla de posiciones',
    bracketTitle: 'Llave eliminatoria',
    knockoutStage: 'Fase eliminatoria',
    championLabel: 'Campeón',
    round: (n, leg) => (leg === 2 ? `Fecha ${n} · Vuelta` : `Fecha ${n}`),
    group: (l) => `Grupo ${l}`,
    formatSlot: (r, l) => `${r}º ${l}`,
    bye: 'Libre',
    byeBadge: 'BYE',
    tbd: 'Por definir',
    scoreAria: (team) => `Marcador de ${team}`,
    koRound: { final: 'Final', semifinal: 'Semifinales', quarterfinal: 'Cuartos de final', round16: 'Octavos de final', round32: '16avos de final', round64: '32avos de final' },
    cols: ['#', 'Equipo', 'Pts', 'PJ', 'PG', 'PE', 'PP', 'GF', 'GC', 'DG'],
    ptsShort: 'pts',
    playedShort: 'PJ',
    winShort: 'PG',
    gdShort: 'DG',
    footerCredit: 'Creado gratis en prancheta.cloud/es/generador-de-fixture/',
    samples: ['Atlético Norte', 'Unión del Sur', 'Real Barrio', 'Estrella Roja', 'Juventud FC', 'Deportivo Sol', 'Tigre FC', 'Nueva Era'],
    convPhoneTitle: 'Llévalo a tu celular',
    convPhoneDesc: '¿Prefieres cargar marcadores en la cancha con imagen para WhatsApp, estadísticas y PDF? Elige tu deporte:',
    convLiveTitle: 'Transmite la tabla en vivo en una TV o enlace',
    convLiveDesc: 'Carga el resultado en la app y la pantalla del club y el celular de cada jugador se actualizan al instante con Prancheta En Vivo.',
    convLiveBtn: 'Conocer Prancheta En Vivo',
    showReg: false,
  },
};

const playUrl = (id, hl, c) => `https://play.google.com/store/apps/details?id=${id}&hl=${hl}&referrer=utm_source%3Dgerador%26utm_medium%3Dtool%26utm_campaign%3D${c}`;
const iosUrl = (id, c) => `https://apps.apple.com/app/apple-store/id${id}?pt=129969771&ct=${c}&mt=8`;

function mount(root) {
  const lang = I18N[root.dataset.lang] ? root.dataset.lang : 'pt';
  const depth = root.dataset.assetDepth || '../';
  const t = I18N[lang];

  root.innerHTML = `<section class="tg-card tg-setup-card" aria-label="${esc(t.formatLabel)}">
<div class="tg-form-grid">
<div class="tg-field"><label for="tg-title">${esc(t.titleLabel)}</label><input id="tg-title" type="text" maxlength="70" placeholder="${esc(t.titlePlaceholder)}" /></div>
<div class="tg-field"><label for="tg-format">${esc(t.formatLabel)}</label><select id="tg-format"><option value="league">${esc(t.formats.league)}</option><option value="knockout">${esc(t.formats.knockout)}</option><option value="groups">${esc(t.formats.groups)}</option></select></div>
<div class="tg-field tg-field-full"><div class="tg-label-row"><label for="tg-teams">${esc(t.teamsLabel)}</label><span class="tg-count" id="tg-count" aria-live="polite"></span></div><textarea id="tg-teams" spellcheck="false" placeholder="${esc(t.teamsPlaceholder)}"></textarea></div>
</div>
<div class="tg-options-row" id="tg-league-opts"><label class="tg-check" for="tg-double"><input id="tg-double" type="checkbox" /><span>${esc(t.doubleRoundLabel)}</span></label></div>
<div class="tg-options-row" id="tg-ko-opts" hidden><label class="tg-check" for="tg-ko-shuffle"><input id="tg-ko-shuffle" type="checkbox" /><span>${esc(t.shuffleDrawLabel)}</span></label></div>
<div class="tg-options-row" id="tg-groups-opts" hidden>
<div class="tg-groups-opts">
<div class="tg-field"><label for="tg-group-count">${esc(t.groupsCountLabel)}</label><select id="tg-group-count"><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="6">6</option><option value="8">8</option></select></div>
<div class="tg-field"><label for="tg-advance">${esc(t.advanceLabel)}</label><select id="tg-advance"><option value="1">1</option><option value="2" selected>2</option><option value="3">3</option><option value="4">4</option></select></div>
</div>
<label class="tg-check" for="tg-groups-double"><input id="tg-groups-double" type="checkbox" /><span>${esc(t.doubleRoundLabel)}</span></label>
</div>
<div class="tg-actions">
<button type="button" class="tg-btn tg-btn-primary" id="tg-generate">${esc(t.btnGenerate)}</button>
<button type="button" class="tg-btn" id="tg-example">${esc(t.btnExample)}</button>
<button type="button" class="tg-btn" id="tg-shuffle">${esc(t.btnShuffle)}</button>
<button type="button" class="tg-btn tg-btn-danger" id="tg-new">${esc(t.btnNew)}</button>
</div>
<div class="tg-alert" id="tg-alert" role="status" aria-live="polite"></div>
</section>
<section class="tg-output" id="tg-output" hidden>
<div class="tg-summary">
<div><h2 class="tg-summary-title" id="tg-out-title"></h2><div class="tg-counter-line"><span id="tg-out-counter"></span><a href="${esc(t.howManyHref)}">${esc(t.howManyLinkText)}</a></div></div>
<div class="tg-summary-actions"><button type="button" class="tg-btn tg-btn-primary" id="tg-copy">${esc(t.btnWhatsApp)}</button><button type="button" class="tg-btn" id="tg-print">${esc(t.btnPrint)}</button></div>
</div>
<div id="tg-board"></div>
<div class="tg-convert" id="tg-convert">
<aside class="tg-conv-card"><div class="tg-conv-body"><h3>${esc(t.convPhoneTitle)}</h3><p>${esc(t.convPhoneDesc)}</p>
<div class="tg-sport-bar" id="tg-sport-bar" role="group" aria-label="${esc(t.convPhoneTitle)}">${SPORT_KEYS.map((k, i) => `<button type="button" class="tg-sport-btn" data-sport="${k}" aria-pressed="${i === 0}">${esc(APPS[k].text[lang][0])}</button>`).join('')}</div>
<div class="tg-app-preview" id="tg-app-preview"></div>
</div></aside>
<aside class="tg-conv-card tg-conv-live"><div class="tg-conv-body"><h3>${esc(t.convLiveTitle)}</h3><p>${esc(t.convLiveDesc)}</p></div><a class="button" href="https://aovivo.prancheta.cloud/?utm_source=gerador" target="_blank" rel="noopener">${esc(t.convLiveBtn)}</a></aside>
${t.showReg ? `<aside class="tg-conv-card tg-conv-reg"><div class="tg-conv-body"><h3>${esc(t.convRegTitle)}</h3><p>${esc(t.convRegDesc)}</p></div><a class="button" href="https://inscricoes.prancheta.cloud/?utm_source=gerador" target="_blank" rel="noopener">${esc(t.convRegBtn)}</a></aside>` : ''}
</div>
</section>`;

  const $ = (id) => root.querySelector(`#${id}`);
  const titleIn = $('tg-title');
  const fmtSel = $('tg-format');
  const teamsIn = $('tg-teams');
  const countEl = $('tg-count');
  const dblIn = $('tg-double');
  const koShufIn = $('tg-ko-shuffle');
  const grpCntSel = $('tg-group-count');
  const advSel = $('tg-advance');
  const grpDblIn = $('tg-groups-double');
  const alertEl = $('tg-alert');
  const outEl = $('tg-output');
  const board = $('tg-board');
  const sportBar = $('tg-sport-bar');

  let state = null;
  let sport = 'futebol';

  const setAlert = (msg, err = false) => {
    alertEl.textContent = msg;
    alertEl.classList.toggle('is-error', err);
  };

  const updateCount = () => { countEl.textContent = t.teamCount(parseTeams(teamsIn.value).length); };
  const syncOpts = () => {
    const f = fmtSel.value;
    $('tg-league-opts').hidden = f !== 'league';
    $('tg-ko-opts').hidden = f !== 'knockout';
    $('tg-groups-opts').hidden = f !== 'groups';
  };

  const save = () => {
    try {
      localStorage.setItem(t.storageKey, JSON.stringify({
        form: {
          title: titleIn.value, format: fmtSel.value, teamsRaw: teamsIn.value,
          doubleRound: dblIn.checked, koShuffle: koShufIn.checked,
          groupCount: Number(grpCntSel.value), advancePerGroup: Number(advSel.value), groupsDouble: grpDblIn.checked,
        },
        sport, state,
      }));
    } catch {}
  };

  const renderSport = () => {
    const app = APPS[sport] || APPS.futebol;
    const [, name, pitch] = app.text[lang];
    sportBar.querySelectorAll('.tg-sport-btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sport === sport)));
    const ios = app.iosId ? `<a class="button button-outline" href="${esc(iosUrl(app.iosId, app.campaign))}" target="_blank" rel="noopener">App Store</a>` : '';
    $('tg-app-preview').innerHTML = `<img src="${esc(depth)}assets/${esc(app.icon)}" alt="" width="60" height="60" /><div class="tg-app-preview-text"><strong>${esc(name)}</strong><span>${esc(pitch)}</span></div><div class="tg-store-links"><a class="button" href="${esc(playUrl(app.playId, t.hl, app.campaign))}" target="_blank" rel="noopener">Google Play</a>${ios}</div>`;
  };

  const standingsHtml = (teams, rounds, qCount = 1) => {
    const rows = computeStandings(teams, rounds);
    return `<div class="tg-table-wrap"><table class="tg-table"><thead><tr>${t.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr class="${i < qCount ? 'is-qualifying' : ''}"><td>${i + 1}</td><td>${esc(r.team)}</td><td class="tg-pts">${r.pts}</td><td>${r.played}</td><td>${r.wins}</td><td>${r.draws}</td><td>${r.losses}</td><td>${r.gf}</td><td>${r.ga}</td><td>${r.gd > 0 ? `+${r.gd}` : r.gd}</td></tr>`).join('')}</tbody></table></div><p class="tg-tie-note">${esc(t.tiebreakerNote)} <a href="${esc(t.tiebreakerHref)}">${esc(t.tiebreakerLinkText)}</a></p>`;
  };

  const roundsHtml = (rounds, scope) => `<div class="tg-rounds">${rounds.map((r) => `<div class="tg-round"><div class="tg-round-head"><span>${esc(t.round(r.number, r.leg))}</span>${r.leg === 2 ? '<span class="tg-round-leg">2</span>' : ''}</div>${r.matches.map((m) => {
    const hs = m.homeScore === '' ? null : Number(m.homeScore);
    const as = m.awayScore === '' ? null : Number(m.awayScore);
    const hw = hs !== null && as !== null && hs > as;
    const aw = hs !== null && as !== null && as > hs;
    return `<div class="tg-match"><span class="tg-team-home ${hw ? 'tg-is-win' : ''}">${esc(m.home)}</span><input class="tg-score" type="number" min="0" max="999" inputmode="numeric" data-scope="${esc(scope)}" data-match="${esc(m.id)}" data-side="home" value="${esc(m.homeScore)}" aria-label="${esc(t.scoreAria(m.home))}" /><span class="tg-x" aria-hidden="true">×</span><input class="tg-score" type="number" min="0" max="999" inputmode="numeric" data-scope="${esc(scope)}" data-match="${esc(m.id)}" data-side="away" value="${esc(m.awayScore)}" aria-label="${esc(t.scoreAria(m.away))}" /><span class="tg-team-away ${aw ? 'tg-is-win' : ''}">${esc(m.away)}</span></div>`;
  }).join('')}${r.bye ? `<div class="tg-bye">${esc(t.bye)}: <strong>${esc(r.bye)}</strong></div>` : ''}</div>`).join('')}</div>`;

  const bracketHtml = (rounds, scope, resolver = null) => {
    const champ = rounds.length ? getKnockoutWinner(rounds[rounds.length - 1].matches[0]) : '';
    const show = (n) => (!n ? t.tbd : resolver?.has(n) ? `${n} (${resolver.get(n)})` : n);
    const sideHtml = (m, side, winner, ready) => {
      const name = side === 'home' ? m.home : m.away;
      const seed = side === 'home' ? m.seedHome : m.seedAway;
      const score = side === 'home' ? m.homeScore : m.awayScore;
      const txt = name ? show(name) : m.isBye ? t.bye : t.tbd;
      const ctrl = m.isBye && !name
        ? `<span class="tg-bye-pill">${esc(t.byeBadge)}</span>`
        : `<input class="tg-score" type="number" min="0" max="999" inputmode="numeric" data-scope="${esc(scope)}" data-match="${esc(m.id)}" data-side="${side}" value="${esc(score)}" aria-label="${esc(t.scoreAria(txt))}" ${ready ? '' : 'disabled'} />`;
      return `<div class="tg-bside ${winner && winner === name ? 'is-winner' : ''}"><span class="tg-bname ${!name ? 'is-muted' : ''}">${seed ? `<span class="tg-bseed">${seed}</span>` : ''}${esc(txt)}</span>${ctrl}</div>`;
    };
    return `${champ ? `<div class="tg-champion"><span>${esc(t.championLabel)}</span><strong>🏆 ${esc(show(champ))}</strong></div>` : ''}<div class="tg-bracket-wrap"><div class="tg-bracket">${rounds.map((r) => `<div class="tg-bcol"><div class="tg-btitle">${esc(t.koRound[r.key] || r.key)}</div><div class="tg-bmatches">${r.matches.map((m) => {
      const w = getKnockoutWinner(m);
      const ready = !m.isBye && Boolean(m.home && m.away);
      return `<div class="tg-bmatch">${sideHtml(m, 'home', w, ready)}${sideHtml(m, 'away', w, ready)}</div>`;
    }).join('')}</div></div>`).join('')}</div></div>`;
  };

  const groupResolver = (groups, adv) => {
    const map = new Map();
    for (const g of groups) {
      const table = computeStandings(g.teams, g.rounds);
      if (!table.some((r) => r.played > 0)) continue;
      for (let rank = 1; rank <= adv; rank += 1) {
        if (table[rank - 1]) map.set(t.formatSlot(rank, g.letter), table[rank - 1].team);
      }
    }
    return map;
  };

  const renderOut = () => {
    if (!state) { outEl.hidden = true; return; }
    outEl.hidden = false;
    $('tg-out-title').textContent = state.title || t.defaultTitle;
    $('tg-out-counter').textContent = t.counter(state.totalMatches, state.totalRounds);

    if (state.format === 'league') {
      board.innerHTML = `<div class="tg-league-grid"><div><div class="tg-section-head"><h3>${esc(t.roundsTitle)}</h3></div>${roundsHtml(state.rounds, 'league')}</div><div class="tg-standings-panel"><div class="tg-section-head"><h3>${esc(t.standingsTitle)}</h3><a href="${esc(t.tiebreakerHref)}">${esc(t.tiebreakerLinkText)}</a></div><div id="tg-standings-inner">${standingsHtml(state.teams, state.rounds, 1)}</div></div></div>`;
    } else if (state.format === 'knockout') {
      board.innerHTML = `<div class="tg-section-head"><h3>${esc(t.bracketTitle)}</h3></div>${bracketHtml(state.rounds, 'knockout')}`;
    } else {
      const res = groupResolver(state.groups, state.advancePerGroup);
      board.innerHTML = `<div class="tg-groups-list">${state.groups.map((g) => `<div class="tg-group-box"><div class="tg-section-head"><h3>${esc(t.group(g.letter))}</h3></div><div class="tg-league-grid"><div>${roundsHtml(g.rounds, `group-${g.letter}`)}</div><div class="tg-standings-panel" id="tg-standings-${esc(g.letter)}">${standingsHtml(g.teams, g.rounds, state.advancePerGroup)}</div></div></div>`).join('')}</div><div class="tg-section-head"><h3>${esc(t.knockoutStage)}</h3></div><div id="tg-groups-bracket">${bracketHtml(state.knockout.rounds, 'groups-ko', res)}</div>`;
    }
    renderSport();
  };

  const patchScore = (rounds, matchId, side, val) => {
    for (const r of rounds) {
      for (const m of r.matches) {
        if (m.id === matchId) {
          if (side === 'home') m.homeScore = val;
          else m.awayScore = val;
          return m;
        }
      }
    }
    return null;
  };

  const highlightRow = (input, m) => {
    const row = input.closest('.tg-match');
    if (!row || !m) return;
    const hs = m.homeScore === '' ? null : Number(m.homeScore);
    const as = m.awayScore === '' ? null : Number(m.awayScore);
    row.querySelector('.tg-team-home')?.classList.toggle('tg-is-win', hs !== null && as !== null && hs > as);
    row.querySelector('.tg-team-away')?.classList.toggle('tg-is-win', hs !== null && as !== null && as > hs);
  };

  const onScore = (input) => {
    if (!state) return;
    const raw = input.value.trim();
    const val = raw === '' ? '' : String(Math.max(0, Math.min(999, parseInt(raw, 10) || 0)));
    const { scope, match, side } = input.dataset;

    if (scope === 'league') {
      const m = patchScore(state.rounds, match, side, val);
      const box = $('tg-standings-inner');
      if (box) box.innerHTML = standingsHtml(state.teams, state.rounds, 1);
      highlightRow(input, m);
      save();
    } else if (scope === 'knockout') {
      patchScore(state.rounds, match, side, val);
      state.rounds = propagateKnockout(state.rounds);
      save();
      renderOut();
    } else if (scope?.startsWith('group-')) {
      const letter = scope.slice(6);
      const g = state.groups.find((x) => x.letter === letter);
      if (g) {
        const m = patchScore(g.rounds, match, side, val);
        const box = $(`tg-standings-${letter}`);
        if (box) box.innerHTML = standingsHtml(g.teams, g.rounds, state.advancePerGroup);
        const bBox = $('tg-groups-bracket');
        if (bBox) bBox.innerHTML = bracketHtml(state.knockout.rounds, 'groups-ko', groupResolver(state.groups, state.advancePerGroup));
        highlightRow(input, m);
      }
      save();
    } else if (scope === 'groups-ko') {
      patchScore(state.knockout.rounds, match, side, val);
      state.knockout.rounds = propagateKnockout(state.knockout.rounds);
      save();
      renderOut();
    }
  };

  board.addEventListener('input', (e) => {
    if (e.target instanceof HTMLInputElement && e.target.classList.contains('tg-score') && e.target.dataset.scope !== 'knockout' && e.target.dataset.scope !== 'groups-ko') {
      onScore(e.target);
    }
  });
  board.addEventListener('change', (e) => {
    if (e.target instanceof HTMLInputElement && e.target.classList.contains('tg-score')) onScore(e.target);
  });

  const generate = () => {
    const format = fmtSel.value;
    const teams = parseTeams(teamsIn.value);
    const min = format === 'groups' ? 4 : 2;
    if (teams.length < min) { setAlert(t.errMinTeams(min), true); teamsIn.focus(); return; }
    const title = titleIn.value.trim() || t.defaultTitle;
    if (format === 'league') {
      state = { format, title, teams, doubleRound: dblIn.checked, ...generateRoundRobin(teams, { doubleRound: dblIn.checked }) };
    } else if (format === 'knockout') {
      state = { format, title, teams, ...generateKnockout(teams, { shuffle: koShufIn.checked }) };
    } else {
      state = { format, title, teams, ...generateGroupsKnockout(teams, { groupCount: Number(grpCntSel.value), advancePerGroup: Number(advSel.value), doubleRound: grpDblIn.checked, formatSlot: t.formatSlot }) };
    }
    save();
    renderOut();
    setAlert(t.msgGenerated);
  };

  $('tg-generate').addEventListener('click', generate);
  $('tg-example').addEventListener('click', () => {
    teamsIn.value = t.samples.join('\n');
    if (!titleIn.value.trim()) titleIn.value = t.defaultTitle;
    updateCount();
    setAlert(t.msgExample);
    generate();
  });
  $('tg-shuffle').addEventListener('click', () => {
    const teams = parseTeams(teamsIn.value);
    if (teams.length < 2) { setAlert(t.errMinTeams(2), true); return; }
    teamsIn.value = shuffleArray(teams).join('\n');
    updateCount();
    setAlert(t.msgShuffled);
    if (state) generate();
    else save();
  });
  $('tg-new').addEventListener('click', () => {
    state = null;
    titleIn.value = '';
    teamsIn.value = '';
    dblIn.checked = false;
    koShufIn.checked = false;
    grpDblIn.checked = false;
    updateCount();
    try { localStorage.removeItem(t.storageKey); } catch {}
    renderOut();
    setAlert(t.msgReset);
    teamsIn.focus();
  });
  $('tg-copy').addEventListener('click', async () => {
    if (!state) return;
    const text = formatWhatsAppText(state, t);
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
      else {
        const a = document.createElement('textarea');
        a.value = text;
        a.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(a);
        a.select();
        document.execCommand('copy');
        a.remove();
      }
      setAlert(t.msgCopied);
    } catch { setAlert(t.msgCopyFail, true); }
  });
  $('tg-print').addEventListener('click', () => window.print());
  sportBar.addEventListener('click', (e) => {
    const btn = e.target.closest('.tg-sport-btn');
    if (!btn) return;
    sport = btn.dataset.sport;
    renderSport();
    save();
  });
  fmtSel.addEventListener('change', () => { syncOpts(); save(); });
  teamsIn.addEventListener('input', () => { updateCount(); save(); });
  titleIn.addEventListener('input', () => {
    if (state) { state.title = titleIn.value.trim() || t.defaultTitle; $('tg-out-title').textContent = state.title; }
    save();
  });

  try {
    const saved = JSON.parse(localStorage.getItem(t.storageKey) || 'null');
    if (saved?.form) {
      titleIn.value = saved.form.title || '';
      fmtSel.value = ['league', 'knockout', 'groups'].includes(saved.form.format) ? saved.form.format : 'league';
      teamsIn.value = saved.form.teamsRaw || '';
      dblIn.checked = Boolean(saved.form.doubleRound);
      koShufIn.checked = Boolean(saved.form.koShuffle);
      if (saved.form.groupCount) grpCntSel.value = String(saved.form.groupCount);
      if (saved.form.advancePerGroup) advSel.value = String(saved.form.advancePerGroup);
      grpDblIn.checked = Boolean(saved.form.groupsDouble);
      if (saved.sport && APPS[saved.sport]) sport = saved.sport;
      if (saved.state) state = saved.state;
    }
  } catch {}

  syncOpts();
  updateCount();
  renderSport();
  if (state) renderOut();
}

const el = document.getElementById('generator-app');
if (el) mount(el);
