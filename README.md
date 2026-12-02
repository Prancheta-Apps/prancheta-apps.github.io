# Prancheta Apps — landing

Site estático da Prancheta Apps (HTML e CSS puros, sem build). Abra `index.html` no navegador para ver.

- `index.html` (PT), `en/`, `es/`, `fr/`, `it/` e `de/`: o mesmo conteúdo nos seis idiomas. Mudou um, mude todos.
- `termos/`: termos de uso e política de privacidade de cada app (`termos/<app>/`, com PT, EN e ES na mesma página) e o índice. O texto veio dos documentos do Savio; mudou o documento, mude a página.
- `styles.css`: estilo de todas as páginas.
- `assets/`: logo, ícones dos apps e a fonte Oswald (OFL), servida daqui.
- `app-ads.txt`: exigido pelo AdMob. Precisa ficar na raiz do domínio cadastrado como site do desenvolvedor na Play Store (`https://prancheta.cloud/app-ads.txt`).

- `blog/`, `es/blog/` e `en/blog/`: o blog em português, espanhol e inglês. Não edite o HTML gerado: escreva o post em `tools/blog/posts/<slug>.html` (PT), `tools/blog/posts-es/<slug>.html` (ES) ou `tools/blog/posts-en/<slug>.html` (EN) — com `"key": "<slug-pt>"` nos posts em ES/EN para ligar os `hreflang` e o seletor de idioma — e rode `node tools/blog/build.mjs`. O script gera os posts, os índices, os `feed.xml`, atualiza a seção `<!-- blog-home -->` nas homes (`index.html`, `es/index.html`, `en/index.html`) e atualiza o bloco do blog no `sitemap.xml`. Os links da Play levam `utm_source=blog` e `utm_campaign=<slug>`.
- `robots.txt`: libera todos os robôs, inclusive os das IAs (GPTBot, ClaudeBot, PerplexityBot etc.), e aponta o sitemap.
- `sitemap.xml`: todas as páginas, com os seis idiomas ligados por `hreflang`. Página nova entra aqui.
- `llms.txt`: resumo do site e dos apps para as IAs. Mudou um app, mude aqui.

Cada `index.html` tem um bloco JSON-LD (`application/ld+json`) com a organização e os apps.

App novo ou retirado da loja: atualize o cartão e o JSON-LD nas seis páginas, o `llms.txt` e o ícone em `assets/`.

Publicado em https://prancheta.cloud pelo GitHub Pages. O deploy é manual: workflow "Deploy" na aba Actions. O domínio está cadastrado em Settings → Pages; o DNS fica na Hostinger (quatro registros A do GitHub Pages e `www` como CNAME de `prancheta-apps.github.io`).
