import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const site = 'https://prancheta.cloud';

const locales = {
  pt: {
    code: 'pt',
    htmlLang: 'pt-BR',
    ogLocale: 'pt_BR',
    hl: 'pt-BR',
    label: '🇧🇷 Português',
    postsDir: 'posts',
    urlPrefix: 'blog/',
    outDir: ['blog'],
    homeFile: 'index.html',
    homeUrl: `${site}/`,
    listAssetDepth: '../',
    listHomeHref: '../',
    postAssetDepth: '../../',
    postHomeHref: '../../',
    blogName: 'Blog da Prancheta',
    blogTitle: 'Blog da Prancheta: campeonato, pelada e tática',
    blogDescription: 'Guias práticos para quem organiza campeonato, pelada e time amador: tabela de jogos, desempate, mensalidade e esquemas táticos.',
    blogHeroP: 'Guias práticos para quem organiza campeonato, cuida do caixa da pelada ou treina time amador. Com calculadoras e tabelas prontas.',
    rssDescription: 'Guias para quem organiza campeonato, pelada e time amador.',
    homeHeading: 'Do blog',
    homeSub: 'Calculadoras, geradores e guias para quem organiza campeonato, pelada e time.',
    homeMore: (n) => `Ver todos os ${n} posts →`,
    formatDate: (iso) => {
      const [y, m, d] = iso.split('-');
      const months = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
      return `${Number(d)} de ${months[Number(m) - 1]} de ${y}`;
    },
    ui: {
      navLabel: 'Principal',
      apps: 'Apps',
      blog: 'Blog',
      home: 'Início',
      crumbsLabel: 'Trilha',
      by: 'Por Prancheta Apps',
      readMin: (m) => `${m} min de leitura`,
      read: 'Ler →',
      downloadFree: 'Baixar grátis',
      faqTitle: 'Perguntas frequentes',
      relatedTitle: 'Leia também',
      terms: 'Termos e privacidade',
      contact: 'Contato',
      rights: '© 2026 Prancheta Apps. Todos os direitos reservados.',
      langLabel: 'Idioma / Language',
    },
    apps: {
      volei: {
        name: 'Tabela de Vôlei',
        icon: 'tabela-de-volei.png',
        id: 'com.prancheta.tabeladevolei',
        pitch: 'Vôlei de quadra, vôlei de praia e futevôlei: grupos, liga, mata-mata, Super 8 e Rei da Praia, placar set a set com tie-break, classificação FIVB, imagem pro WhatsApp e PDF.',
      },
      pickleball: {
        name: 'Tabela de Pickleball',
        icon: 'tabela-de-pickleball.png',
        id: 'com.prancheta.tabeladepickleball',
        pitch: 'Round robin com troca de parceiro, Mexicano, Rei da Quadra, grupos e mata-mata: games até 11, 15 ou 21, ranking na hora, imagem pro WhatsApp, PDF e Modo TV.',
      },
      tabela: {
        name: 'Tabela de Futebol',
        icon: 'tabela-de-futebol.png',
        id: 'com.prancheta.tabeladefutebol',
        iosId: '6841417165',
        pitch: 'Cadastre os times, o app monta os jogos e a classificação sai sozinha a cada placar. Mata-mata, grupos, artilharia e PDF para o grupo.',
      },
      beach: {
        name: 'Tabela de Beach Tennis',
        icon: 'tabela-de-beach-tennis.png',
        id: 'com.prancheta.tabeladebeachtennis',
        iosId: '6845692726',
        pitch: 'Super 8 (de 5 a 20 jogadores), Rei da Quadra e torneio de duplas: placar em games, tie-break, ranking automático, imagem pro WhatsApp e PDF.',
      },
      padel: {
        name: 'Tabela de Padel',
        icon: 'tabela-de-padel.png',
        id: 'com.prancheta.tabeladepadel',
        iosId: '6847098635',
        pitch: 'Americano (5 a 20 jogadores), Mexicano (até 32), Pozo (Rei da Quadra), grupos e mata-mata: placar em 16/21/24/32 pontos ou sets, ranking na hora, imagem pro WhatsApp, PDF e Modo TV.',
      },
      quadro: {
        name: 'Quadro Tático',
        icon: 'quadro-tatico.png',
        id: 'com.prancheta.quadrotaticodeesportes',
        iosId: '6845693041',
        pitch: 'Monte a jogada no celular em passos, dê play para ver os jogadores se mexendo e mande a imagem ou o vídeo para o time.',
      },
      peteleco: {
        name: 'Futebol de Botão: Peteleco',
        icon: 'peteleco-cards.png',
        id: 'com.prancheta.peteleco',
        iosId: '6846058076',
        pitch: 'Futebol de botão com cartas de poder: jogue contra o computador, com um amigo no mesmo celular ou online, e faça a Rota do Brasil.',
      },
      caixa: {
        name: 'Caixa da Pelada',
        icon: 'caixa-da-pelada.png',
        id: 'com.prancheta.financafacil',
        iosId: '6846048093',
        pitch: 'Marque quem pagou, veja quem está devendo e mande a cobrança pronta no grupo. Semanal, quinzenal ou mensal, fixo ou avulso.',
      },
    },
  },
  es: {
    code: 'es',
    htmlLang: 'es',
    ogLocale: 'es_ES',
    hl: 'es',
    label: '🇪🇸 Español',
    postsDir: 'posts-es',
    urlPrefix: 'es/blog/',
    outDir: ['es', 'blog'],
    homeFile: 'es/index.html',
    homeUrl: `${site}/es/`,
    listAssetDepth: '../../',
    listHomeHref: '../',
    postAssetDepth: '../../../',
    postHomeHref: '../../',
    blogName: 'Blog de Prancheta',
    blogTitle: 'Blog de Prancheta: torneos, fútbol amateur y táctica',
    blogDescription: 'Guías prácticas para quienes organizan torneos, llevan la caja del equipo o entrenan fútbol amateur: fixture, desempate, cuotas y formaciones tácticas.',
    blogHeroP: 'Guías prácticas para organizar torneos, llevar la caja del equipo o entrenar fútbol amateur. Con calculadoras y generadores listos para usar.',
    rssDescription: 'Guías para quienes organizan torneos, partidos con amigos y equipos amateur.',
    homeHeading: 'Del blog',
    homeSub: 'Calculadoras, generadores y guías para quienes organizan torneos, partidos y equipos.',
    homeMore: (n) => `Ver los ${n} artículos →`,
    formatDate: (iso) => {
      const [y, m, d] = iso.split('-');
      const months = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
      return `${Number(d)} de ${months[Number(m) - 1]} de ${y}`;
    },
    ui: {
      navLabel: 'Principal',
      apps: 'Apps',
      blog: 'Blog',
      home: 'Inicio',
      crumbsLabel: 'Ruta',
      by: 'Por Prancheta Apps',
      readMin: (m) => `${m} min de lectura`,
      read: 'Leer →',
      downloadFree: 'Descargar gratis',
      faqTitle: 'Preguntas frecuentes',
      relatedTitle: 'Lee también',
      terms: 'Términos y privacidad',
      contact: 'Contacto',
      rights: '© 2026 Prancheta Apps. Todos los derechos reservados.',
      langLabel: 'Idioma / Language',
    },
    apps: {
      volei: {
        name: 'Vóley y Vóley Playa: Torneos',
        icon: 'tabela-de-volei.png',
        id: 'com.prancheta.tabeladevolei',
        pitch: 'Vóley de pista, vóley playa y futvóley: grupos, liga, eliminatorias, Super 8 y Rey de la Playa, marcador set a set con tie-break, clasificación FIVB, imagen para WhatsApp y PDF.',
      },
      pickleball: {
        name: 'Pickleball: Torneo Round Robin',
        icon: 'tabela-de-pickleball.png',
        id: 'com.prancheta.tabeladepickleball',
        pitch: 'Round robin con cambio de pareja, Mexicano, Rey de la Pista, grupos y eliminatorias: juegos a 11, 15 o 21, ranking al instante, imagen para WhatsApp, PDF y Modo TV.',
      },
      tabela: {
        name: 'Tabla de Fútbol',
        icon: 'tabela-de-futebol.png',
        id: 'com.prancheta.tabeladefutebol',
        iosId: '6841417165',
        pitch: 'Carga los equipos, la app arma el fixture y la tabla de posiciones se actualiza sola con cada resultado. Eliminatorias, grupos, goleadores y PDF para el grupo.',
      },
      beach: {
        name: 'Tabla de Beach Tennis',
        icon: 'tabela-de-beach-tennis.png',
        id: 'com.prancheta.tabeladebeachtennis',
        iosId: '6845692726',
        pitch: 'Super 8 (de 5 a 20 jugadores), Rey de la Cancha y torneos de parejas: marcador en juegos, tie-break, ranking automático, imagen para WhatsApp y PDF.',
      },
      padel: {
        name: 'Pádel Americano',
        icon: 'tabela-de-padel.png',
        id: 'com.prancheta.tabeladepadel',
        iosId: '6847098635',
        pitch: 'Americano (5 a 20 jugadores), Mexicano (hasta 32), Pozo (Rey de la Pista), grupos y eliminatorias: marcador a 16/21/24/32 puntos o sets, ranking en vivo, imagen para WhatsApp, PDF y Modo TV.',
      },
      quadro: {
        name: 'Pizarra Táctica',
        icon: 'quadro-tatico.png',
        id: 'com.prancheta.quadrotaticodeesportes',
        iosId: '6845693041',
        pitch: 'Arma la jugada en el celular paso a paso, dale play para ver moverse a los jugadores y envía la imagen o el video al equipo.',
      },
      peteleco: {
        name: 'Peteleco Cards',
        icon: 'peteleco-cards.png',
        id: 'com.prancheta.peteleco',
        iosId: '6846058076',
        pitch: 'Fútbol de botones con cartas de poder: juega contra la computadora, con un amigo en el mismo celular o en línea, y recorre la Ruta de Brasil.',
      },
      caixa: {
        name: 'Caja del Equipo',
        icon: 'caixa-da-pelada.png',
        id: 'com.prancheta.financafacil',
        iosId: '6846048093',
        pitch: 'Marca quién pagó, mira quién debe y envía el resumen listo al grupo. Semanal, quincenal o mensual, fijos o invitados.',
      },
    },
  },
  en: {
    code: 'en',
    htmlLang: 'en',
    ogLocale: 'en_US',
    hl: 'en',
    label: '🇬🇧 English',
    postsDir: 'posts-en',
    urlPrefix: 'en/blog/',
    outDir: ['en', 'blog'],
    homeFile: 'en/index.html',
    homeUrl: `${site}/en/`,
    listAssetDepth: '../../',
    listHomeHref: '../',
    postAssetDepth: '../../../',
    postHomeHref: '../../',
    blogName: 'Prancheta Blog',
    blogTitle: 'Prancheta Blog: tournaments, pickup soccer and tactics',
    blogDescription: 'Practical guides for tournament organizers, pickup soccer hosts and amateur coaches: round-robin schedules, brackets, tiebreakers, team dues and tactics.',
    blogHeroP: 'Practical guides for organizing tournaments, managing team dues or coaching amateur squads. With free calculators and generators.',
    rssDescription: 'Practical guides for tournament organizers, pickup soccer hosts and amateur coaches.',
    homeHeading: 'From the blog',
    homeSub: 'Calculators, generators and guides for tournament organizers, pickup games and coaches.',
    homeMore: (n) => `View all ${n} posts →`,
    formatDate: (iso) => {
      const [y, m, d] = iso.split('-');
      const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      return `${months[Number(m) - 1]} ${Number(d)}, ${y}`;
    },
    ui: {
      navLabel: 'Main',
      apps: 'Apps',
      blog: 'Blog',
      home: 'Home',
      crumbsLabel: 'Breadcrumb',
      by: 'By Prancheta Apps',
      readMin: (m) => `${m} min read`,
      read: 'Read →',
      downloadFree: 'Download free',
      faqTitle: 'Frequently asked questions',
      relatedTitle: 'Read next',
      terms: 'Terms and privacy',
      contact: 'Contact',
      rights: '© 2026 Prancheta Apps. All rights reserved.',
      langLabel: 'Language / Idioma',
    },
    apps: {
      volei: {
        name: 'Volleyball & Beach Volleyball',
        icon: 'tabela-de-volei.png',
        id: 'com.prancheta.tabeladevolei',
        pitch: 'Indoor volleyball, beach volleyball and footvolley: pools, leagues, brackets, Super 8 and King of the Beach, set-by-set scores with tie-break, FIVB standings, WhatsApp image and PDF.',
      },
      pickleball: {
        name: 'Pickleball Round Robin Maker',
        icon: 'tabela-de-pickleball.png',
        id: 'com.prancheta.tabeladepickleball',
        pitch: 'Rotating-partner round robins, Mexicano, King of the Court, pools and brackets: games to 11, 15 or 21, live standings, shareable image, PDF and TV mode.',
      },
      tabela: {
        name: 'Football Table',
        icon: 'tabela-de-futebol.png',
        id: 'com.prancheta.tabeladefutebol',
        iosId: '6841417165',
        pitch: 'Add the teams, let the app build the schedule and update standings after every score. Knockout brackets, groups, top scorers and instant PDFs.',
      },
      beach: {
        name: 'Beach Tennis Table',
        icon: 'tabela-de-beach-tennis.png',
        id: 'com.prancheta.tabeladebeachtennis',
        iosId: '6845692726',
        pitch: 'Super 8 (5 to 20 players), King of the Court and doubles tournaments: game scores, tiebreaks, automatic rankings, WhatsApp images and PDFs.',
      },
      padel: {
        name: 'Padel Americano',
        icon: 'tabela-de-padel.png',
        id: 'com.prancheta.tabeladepadel',
        iosId: '6847098635',
        pitch: 'Americano (5 to 20 players), Mexicano (up to 32), King of the Court (Pozo), groups & brackets: 16/21/24/32-point scoring or sets, live rankings, WhatsApp cards, PDF & Live TV Mode.',
      },
      quadro: {
        name: 'Tactical Board',
        icon: 'quadro-tatico.png',
        id: 'com.prancheta.quadrotaticodeesportes',
        iosId: '6845693041',
        pitch: 'Build plays step by step on your phone, hit play to animate player movement and share the image or video with your team.',
      },
      peteleco: {
        name: 'Peteleco Cards',
        icon: 'peteleco-cards.png',
        id: 'com.prancheta.peteleco',
        iosId: '6846058076',
        pitch: 'Button football with power cards: play against the computer, with a friend on one device or online, and take on the Road across Brazil.',
      },
      caixa: {
        name: 'Team Fund',
        icon: 'caixa-da-pelada.png',
        id: 'com.prancheta.financafacil',
        iosId: '6846048093',
        pitch: 'Track who paid, see who still owes and send a ready-made summary to the group chat. Weekly, biweekly or monthly, regulars or drop-ins.',
      },
    },
  },
};

const localeOrder = ['pt', 'en', 'es'];
const gkLabels = new Set(['GL', 'GK', 'PO', 'ARQ']);

const quadra = (spec, title, kind = 'quadra') => {
  const [who, moves = ''] = spec.split(';');
  const players = who.trim().split('|').map((t) => {
    const [label, x, y] = t.trim().split(/\s+/);
    return { label, x: Number(x), y: Number(y) };
  });
  const arrows = moves.trim() ? moves.trim().split('|').map((m) => m.trim().split('>').map((pt) => pt.trim().split(/\s+/).map(Number))) : [];
  const line = 'stroke="#ffffff" stroke-opacity="0.85" stroke-width="2" fill="none"';
  return `<svg viewBox="0 0 400 240" role="img" aria-label="${esc(title)}">
            <defs><marker id="seta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ffc400" /></marker></defs>
            <rect width="400" height="240" fill="#2f8f4e" />
            <rect x="10" y="10" width="380" height="220" ${line} />
            <line x1="200" y1="10" x2="200" y2="230" ${line} />
            <circle cx="200" cy="120" r="30" ${line} />
${kind === 'campo'
    ? `            <rect x="10" y="62" width="58" height="116" ${line} />
            <rect x="10" y="94" width="22" height="52" ${line} />
            <rect x="332" y="62" width="58" height="116" ${line} />
            <rect x="368" y="94" width="22" height="52" ${line} />`
    : `            <path d="M10 60 A60 60 0 0 1 70 120 A60 60 0 0 1 10 180" ${line} />
            <path d="M390 60 A60 60 0 0 0 330 120 A60 60 0 0 0 390 180" ${line} />`}
            <rect x="2" y="100" width="8" height="40" ${line} />
            <rect x="390" y="100" width="8" height="40" ${line} />
${arrows.map(([[x1, y1], [x2, y2]]) => `            <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#ffc400" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#seta)" />`).join('\n')}
${players.map(({ label, x, y }) => `            <circle cx="${x}" cy="${y}" r="${kind === 'campo' ? 14 : 17}" fill="${gkLabels.has(label) ? '#ff8a3d' : '#ffffff'}" stroke="#0d2a14" stroke-width="2" /><text x="${x}" y="${y + 5}" text-anchor="middle" font-family="Arial, sans-serif" font-size="${kind === 'campo' ? 11 : 13}" font-weight="700" fill="${label === 'XX' ? '#ffffff' : '#0d2a14'}">${label === 'XX' ? '' : label}</text>`).join('\n')}
          </svg>`;
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const playLink = (loc, appKey, campaign) =>
  `https://play.google.com/store/apps/details?id=${loc.apps[appKey].id}&amp;hl=${loc.hl}&amp;referrer=utm_source%3Dblog%26utm_medium%3Dpost%26utm_campaign%3D${campaign}`;

const iosLink = (loc, appKey, campaign) =>
  `https://apps.apple.com/app/apple-store/id${loc.apps[appKey].iosId}?pt=129969771&amp;ct=${`blog_${campaign}`.slice(0, 40)}&amp;mt=8`;

const org = { '@type': 'Organization', '@id': `${site}/#org`, name: 'Prancheta Apps', url: `${site}/`, logo: `${site}/assets/logo.png` };

const postsByLocale = {};
const byKey = {};

for (const code of localeOrder) {
  const loc = locales[code];
  const dir = join(here, loc.postsDir);
  if (!existsSync(dir)) {
    postsByLocale[code] = [];
    continue;
  }
  const list = readdirSync(dir)
    .filter((f) => f.endsWith('.html'))
    .map((f) => {
      const raw = readFileSync(join(dir, f), 'utf8');
      const match = raw.match(/^<!--\s*([\s\S]*?)\s*-->\r?\n([\s\S]*)$/);
      if (!match) throw new Error(`${loc.postsDir}/${f}: falta o cabeçalho JSON`);
      const data = JSON.parse(match[1]);
      const slug = f.replace(/\.html$/, '');
      const key = data.key || slug;
      return { ...data, slug, key, body: match[2] };
    })
    .sort((a, b) => b.date.localeCompare(a.date) || a.order - b.order);
  postsByLocale[code] = list;
  for (const p of list) {
    byKey[p.key] ||= {};
    byKey[p.key][code] = `${loc.urlPrefix}${p.slug}/`;
  }
}

const activeLocales = localeOrder.filter((code) => postsByLocale[code].length > 0);
const listPaths = Object.fromEntries(activeLocales.map((code) => [code, locales[code].urlPrefix]));

const alternateLinks = (pathsByLang) => {
  const entries = localeOrder.filter((code) => pathsByLang[code]);
  if (entries.length <= 1) return '';
  const defaultPath = pathsByLang.pt || pathsByLang[entries[0]];
  return [
    ...entries.map((code) => `    <link rel="alternate" hreflang="${locales[code].htmlLang}" href="${site}/${pathsByLang[code]}" />`),
    `    <link rel="alternate" hreflang="x-default" href="${site}/${defaultPath}" />`,
  ].join('\n');
};

const langPicker = (currentCode, assetDepth, pathsByLang) => {
  const entries = localeOrder.filter((code) => pathsByLang[code]);
  if (entries.length <= 1) return '';
  const loc = locales[currentCode];
  return `      <label class="lang-picker" aria-label="${loc.ui.langLabel}">
        <select onchange="if (this.value) location.href = this.value">
${entries.map((code) => `          <option value="${code === currentCode ? '' : `${assetDepth}${pathsByLang[code]}`}"${code === currentCode ? ' selected' : ''}>${locales[code].label}</option>`).join('\n')}
        </select>
      </label>`;
};

const head = ({ loc, title, description, url, type, jsonLd, assetDepth, homeHref, blogHref, alternates, extraHead = '' }) => {
  const altHtml = alternateLinks(alternates);
  const pickerHtml = langPicker(loc.code, assetDepth, alternates);
  return `<!doctype html>
<html lang="${loc.htmlLang}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#23803a" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <link rel="canonical" href="${url}" />
${altHtml ? `${altHtml}\n` : ''}    <meta property="og:type" content="${type}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:image" content="${site}/assets/og.jpg" />
    <meta property="og:locale" content="${loc.ogLocale}" />
    <meta property="og:site_name" content="Prancheta Apps" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="alternate" type="application/rss+xml" title="${esc(loc.blogName)}" href="${site}/${loc.urlPrefix}feed.xml" />
    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
    <link rel="icon" href="${assetDepth}assets/icone-192.png" type="image/png" />
    <link rel="apple-touch-icon" href="${assetDepth}assets/icone-192.png" />
    <link rel="preload" href="${assetDepth}assets/oswald-600.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="${assetDepth}styles.css" />
${extraHead ? `${extraHead}\n` : ''}    <script src="${assetDepth}assets/meta-pixel.js" defer></script>
  </head>
  <body>
    <noscript><img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=1632443334849658&amp;ev=PageView&amp;noscript=1" alt="" /></noscript>
    <header class="doc-header">
      <a class="doc-brand" href="${homeHref}"><img src="${assetDepth}assets/logo.png" alt="" width="40" height="40" />Prancheta <span>Apps</span></a>
      <div class="header-right">
      <nav class="top-nav" aria-label="${loc.ui.navLabel}">
        <a href="${homeHref}">${loc.ui.apps}</a>
        <a href="${blogHref}" aria-current="page">${loc.ui.blog}</a>
      </nav>
${pickerHtml ? `${pickerHtml}\n` : ''}      </div>
    </header>
`;
};

const foot = (loc, assetDepth, blogHref) => `    <footer class="footer">
      <a href="${blogHref}">${loc.ui.blog}</a>
      <a href="${assetDepth}termos/">${loc.ui.terms}</a>
      <a href="mailto:contato@prancheta.cloud">${loc.ui.contact}</a>
      <span>${loc.ui.rights}</span>
    </footer>
  </body>
</html>
`;

const sitemapUrl = (locUrl, alternates, lastmod) => {
  const entries = localeOrder.filter((code) => alternates[code]);
  if (entries.length <= 1) {
    return `  <url><loc>${locUrl}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`;
  }
  const defaultPath = alternates.pt || alternates[entries[0]];
  return [
    `  <url>`,
    `    <loc>${locUrl}</loc>`,
    ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
    ...entries.map((code) => `    <xhtml:link rel="alternate" hreflang="${locales[code].htmlLang}" href="${site}/${alternates[code]}" />`),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${site}/${defaultPath}" />`,
    `  </url>`,
  ].join('\n');
};

const sitemapLines = ['  <!-- blog -->'];
const counts = [];

for (const code of activeLocales) {
  const loc = locales[code];
  const posts = postsByLocale[code];
  const bySlug = Object.fromEntries(posts.map((p) => [p.slug, p]));
  const listUrl = `${site}/${loc.urlPrefix}`;
  const outBase = join(root, ...loc.outDir);
  mkdirSync(outBase, { recursive: true });

  sitemapLines.push(sitemapUrl(listUrl, listPaths));

  for (const p of posts) {
    const url = `${listUrl}${p.slug}/`;
    const alternates = byKey[p.key] || { [code]: `${loc.urlPrefix}${p.slug}/` };
    const graph = [
      {
        '@type': 'BlogPosting',
        headline: p.h1,
        description: p.description,
        datePublished: p.date,
        dateModified: p.updated || p.date,
        inLanguage: loc.htmlLang,
        mainEntityOfPage: url,
        image: `${site}/assets/og.jpg`,
        author: org,
        publisher: org,
        keywords: p.keywords.join(', '),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Prancheta Apps', item: loc.homeUrl },
          { '@type': 'ListItem', position: 2, name: loc.ui.blog, item: listUrl },
          { '@type': 'ListItem', position: 3, name: p.h1, item: url },
        ],
      },
    ];
    if (p.faq?.length) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: p.faq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      });
    }
    const app = loc.apps[p.app];
    const ctaButtons = app.iosId
      ? `<div class="cta-actions">
            <a class="button" href="${playLink(loc, p.app, p.slug)}" target="_blank" rel="noopener">Google Play</a>
            <a class="button button-outline" href="${iosLink(loc, p.app, p.slug)}" target="_blank" rel="noopener">App Store</a>
          </div>`
      : `<a class="button" href="${playLink(loc, p.app, p.slug)}" target="_blank" rel="noopener">${loc.ui.downloadFree}</a>`;
    const cta = `<aside class="cta">
          <img src="${loc.postAssetDepth}assets/${app.icon}" alt="" width="72" height="72" loading="lazy" />
          <div>
            <strong>${app.name}</strong>
            <p>${app.pitch}</p>
          </div>
          ${ctaButtons}
        </aside>`;
    const regCta =
      loc.code === 'pt' && ['beach', 'padel', 'pickleball', 'volei', 'tabela'].includes(p.app)
        ? `<aside class="cta cta-reg">
          <img src="${loc.postAssetDepth}assets/icone-192.png" alt="" width="72" height="72" loading="lazy" />
          <div>
            <strong>Vai abrir inscrições?</strong>
            <p>Com o Prancheta Inscrições você cria a página do torneio com categorias, vagas, lista de espera e Pix direto para você. Grátis até 16 inscrições.</p>
          </div>
          <a class="button" href="https://inscricoes.prancheta.cloud/?utm_source=blog&amp;utm_campaign=${p.slug}" target="_blank" rel="noopener">Criar página de inscrição</a>
        </aside>`
        : '';
    const faq = p.faq?.length
      ? `<section class="faq">
          <h2>${loc.ui.faqTitle}</h2>
${p.faq.map(({ q, a }) => `          <details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
        </section>`
      : '';
    const related = (p.related || []).filter((s) => bySlug[s]);
    const relatedHtml = related.length
      ? `<section class="related">
          <h2>${loc.ui.relatedTitle}</h2>
          <ul>
${related.map((s) => `            <li><a href="../${s}/">${esc(bySlug[s].h1)}</a></li>`).join('\n')}
          </ul>
        </section>`
      : '';
    const body = p.body
      .replace(/\{\{cta\}\}/g, cta)
      .replace(/\{\{(quadra|campo) ([^}]+?) :: ([^}]+)\}\}/g, (_, kind, spec, title) => quadra(spec, title, kind))
      .trim();
    const hasGenerator = body.includes('data-prancheta-gerador');
    const extraHead = hasGenerator
      ? `    <link rel="stylesheet" href="${loc.postAssetDepth}assets/gerador/widget.css" />
    <script src="${loc.postAssetDepth}assets/gerador/config.js" defer></script>
    <script src="${loc.postAssetDepth}assets/gerador/engine.js" defer></script>
    <script src="${loc.postAssetDepth}assets/gerador/widget.js" defer></script>`
      : '';
    const html =
      head({
        loc,
        title: p.title,
        description: p.description,
        url,
        type: 'article',
        jsonLd: { '@context': 'https://schema.org', '@graph': graph },
        assetDepth: loc.postAssetDepth,
        homeHref: loc.postHomeHref,
        blogHref: '../',
        alternates,
        extraHead,
      }) +
      `    <main>
      <article class="post">
        <nav class="crumbs" aria-label="${loc.ui.crumbsLabel}"><a href="${loc.postHomeHref}">${loc.ui.home}</a> › <a href="../">${loc.ui.blog}</a> › ${esc(p.tag)}</nav>
        <h1>${esc(p.h1)}</h1>
        <p class="lead">${p.lead}</p>
        <p class="meta">${loc.ui.by} · <time datetime="${p.date}">${loc.formatDate(p.date)}</time> · ${loc.ui.readMin(p.minutes)}</p>
        ${body}
        ${cta}${regCta ? `\n        ${regCta}` : ''}
        ${faq}
        ${relatedHtml}
      </article>
    </main>
` +
      foot(loc, loc.postAssetDepth, '../');
    mkdirSync(join(outBase, p.slug), { recursive: true });
    writeFileSync(join(outBase, p.slug, 'index.html'), html);
    sitemapLines.push(sitemapUrl(url, alternates, p.updated || p.date));
  }

  const listLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        '@id': `${listUrl}#blog`,
        name: loc.blogName,
        url: listUrl,
        inLanguage: loc.htmlLang,
        publisher: org,
        blogPost: posts.map((p) => ({ '@type': 'BlogPosting', headline: p.h1, url: `${listUrl}${p.slug}/`, datePublished: p.date })),
      },
    ],
  };
  const listHtml =
    head({
      loc,
      title: loc.blogTitle,
      description: loc.blogDescription,
      url: listUrl,
      type: 'website',
      jsonLd: listLd,
      assetDepth: loc.listAssetDepth,
      homeHref: loc.listHomeHref,
      blogHref: './',
      alternates: listPaths,
    }) +
    `    <main>
      <section class="blog-hero">
        <h1>${esc(loc.blogName)}</h1>
        <p>${esc(loc.blogHeroP)}</p>
      </section>
      <ul class="post-list">
${posts
  .map(
    (p) => `        <li class="post-card">
          <span class="post-cover"></span>
          <a href="${p.slug}/">
            <span class="tag">${esc(p.tag)}</span>
            <h2>${esc(p.h1)}</h2>
            <p>${esc(p.description)}</p>
            <span class="read">${loc.ui.read}</span>
          </a>
        </li>`,
  )
  .join('\n')}
      </ul>
    </main>
` +
    foot(loc, loc.listAssetDepth, './');
  writeFileSync(join(outBase, 'index.html'), listHtml);

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${esc(loc.blogName)}</title>
    <link>${listUrl}</link>
    <description>${esc(loc.rssDescription)}</description>
    <language>${loc.htmlLang}</language>
${posts
  .map(
    (p) => `    <item>
      <title>${esc(p.h1)}</title>
      <link>${listUrl}${p.slug}/</link>
      <guid>${listUrl}${p.slug}/</guid>
      <pubDate>${new Date(`${p.date}T12:00:00-03:00`).toUTCString()}</pubDate>
      <description>${esc(p.description)}</description>
    </item>`,
  )
  .join('\n')}
  </channel>
</rss>
`;
  writeFileSync(join(outBase, 'feed.xml'), rss);

  const home = posts.filter((p) => !p.hideFromHome).slice(0, 6);
  const homeHtml = `      <!-- blog-home -->
      <section id="blog" class="section home-blog">
        <h2>${esc(loc.homeHeading)}</h2>
        <p class="home-blog-sub">${esc(loc.homeSub)}</p>
        <ul class="post-list">
${home
  .map(
    (p) => `          <li class="post-card">
            <span class="post-cover"></span>
            <a href="blog/${p.slug}/">
              <span class="tag">${esc(p.tag)}</span>
              <h3>${esc(p.h1)}</h3>
              <p>${esc(p.description)}</p>
              <span class="read">${loc.ui.read}</span>
            </a>
          </li>`,
  )
  .join('\n')}
        </ul>
        <p class="more"><a href="blog/">${esc(loc.homeMore(posts.length))}</a></p>
      </section>
      <!-- /blog-home -->`;
  const indexPath = join(root, loc.homeFile);
  const indexHtml = readFileSync(indexPath, 'utf8');
  if (indexHtml.includes('<!-- blog-home -->')) {
    writeFileSync(indexPath, indexHtml.replace(/      <!-- blog-home -->[\s\S]*?<!-- \/blog-home -->/, homeHtml));
  }
  counts.push(`${code}: ${posts.length}`);
}

sitemapLines.push('  <!-- /blog -->');
const sitemapPath = join(root, 'sitemap.xml');
const sitemap = readFileSync(sitemapPath, 'utf8');
const cleaned = sitemap.replace(/\r?\n  <!-- blog -->[\s\S]*?<!-- \/blog -->/, '');
writeFileSync(sitemapPath, cleaned.replace('</urlset>', `${sitemapLines.join('\n')}\n</urlset>`));

console.log(counts.join(', '));
