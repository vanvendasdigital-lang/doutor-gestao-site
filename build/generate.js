#!/usr/bin/env node
// Gera, a cada deploy no Netlify:
//   - a pagina individual de cada artigo criado pelo painel (/admin), a
//     partir de content/artigos-novos/*.json
//   - as listagens (artigos/, artigos/categoria/<slug>/, com paginacao)
//   - data/artigos-search.js (busca client-side)
//   - sitemap.xml
// combinando os 198 artigos "legados" (data/artigos-data.json, cujas paginas
// INDIVIDUAIS continuam sendo geradas pelos scripts PowerShell, a mao, como
// sempre foi) com os artigos novos publicados pelo cliente via /admin.
//
// Rodado automaticamente pelo Netlify (ver netlify.toml -> [build].command).
// Para rodar localmente: node build/generate.js

'use strict';
const fs = require('fs');
const path = require('path');

const root = process.cwd();
const dataPath = path.join(root, 'data', 'artigos-data.json');
const novosDir = path.join(root, 'content', 'artigos-novos');
const utf8 = 'utf8';

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, utf8));
}

function writeFile(p, content) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content, utf8);
}

function htmlAttr(s) {
  if (s === null || s === undefined) return '';
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const ACCENT_MAP = {
  'á': 'a', 'à': 'a', 'ã': 'a', 'â': 'a', 'ä': 'a',
  'é': 'e', 'è': 'e', 'ê': 'e', 'ë': 'e',
  'í': 'i', 'ì': 'i', 'î': 'i', 'ï': 'i',
  'ó': 'o', 'ò': 'o', 'õ': 'o', 'ô': 'o', 'ö': 'o',
  'ú': 'u', 'ù': 'u', 'û': 'u', 'ü': 'u',
  'ç': 'c',
};

function slugify(s) {
  let out = String(s).toLowerCase();
  out = out.replace(/[áàãâäéèêëíìîïóòõôöúùûüç]/g, (ch) => ACCENT_MAP[ch] || ch);
  out = out.replace(/[^a-z0-9]+/g, '-');
  out = out.replace(/^-+|-+$/g, '');
  return out;
}

function getCategorySlug(name) {
  return slugify(name);
}

function getCoverClass(slug) {
  let sum = 0;
  for (const ch of slug) sum += ch.charCodeAt(0);
  const variant = (sum % 5) + 1;
  return variant === 1 ? '' : ` cover-v${variant}`;
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
function formatDateDisplay(dateSort) {
  const [y, m, d] = String(dateSort).split('-').map(Number);
  return `${String(d).padStart(2, '0')} ${MESES[m - 1]} ${y}`;
}

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// ---------------------------------------------------------------------
// Carrega os artigos legados + os novos (criados via /admin) e junta tudo
// numa so lista, sempre ordenada da mais recente para a mais antiga.
// ---------------------------------------------------------------------

const legacyItems = readJson(dataPath);

let novosItems = [];
if (fs.existsSync(novosDir)) {
  const files = fs.readdirSync(novosDir).filter((f) => f.endsWith('.json'));
  novosItems = files.map((f) => {
    const raw = readJson(path.join(novosDir, f));
    if (!raw.slug) throw new Error(`content/artigos-novos/${f}: falta o campo "slug".`);
    if (!raw.dateSort) throw new Error(`content/artigos-novos/${f}: falta o campo "dateSort".`);
    if (!raw.title) throw new Error(`content/artigos-novos/${f}: falta o campo "title".`);
    if (!raw.category) throw new Error(`content/artigos-novos/${f}: falta o campo "category".`);
    return {
      title: raw.title,
      excerpt: raw.excerpt || '',
      link: `/${raw.slug}/`,
      date: formatDateDisplay(raw.dateSort),
      dateSort: raw.dateSort,
      category: raw.category,
      relatedProducts: raw.relatedProducts || [],
      image: raw.image || null,
      fullContent: raw.fullContent || '',
      _slug: raw.slug,
      _isNew: true,
    };
  });
}

const allItems = legacyItems.concat(novosItems).sort((a, b) => {
  if (a.dateSort < b.dateSort) return 1;
  if (a.dateSort > b.dateSort) return -1;
  return 0;
});

console.log(`[generate] ${legacyItems.length} artigos legados + ${novosItems.length} artigo(s) novo(s) do painel = ${allItems.length} no total.`);

// ---------------------------------------------------------------------
// Pagina individual de cada artigo NOVO (os legados ja existem como
// arquivo estatico, gerados a mao por build-artigo-paginas.ps1 — nao
// mexemos neles aqui).
// ---------------------------------------------------------------------

const WA_CTA_ARTIGO = 'https://wa.me/5531996150785?text=Ol%C3%A1!%20Li%20um%20artigo%20no%20site%20e%20gostaria%20de%20saber%20mais.';

function getBodyHtml(item) {
  if (item.fullContent) {
    const paragraphs = item.fullContent.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    if (paragraphs.length > 0) {
      return paragraphs.map((p) => `<p>${htmlAttr(p)}</p>`).join('\n      ');
    }
  }
  return `<p>${htmlAttr(item.excerpt)}</p>`;
}

function relatedCtaHtml(item) {
  const products = (item.relatedProducts || []).filter((p) => p && p.url);
  if (products.length === 0) return '';
  const links = products
    .map((p) => `<a class="btn btn-purple" href="../${p.url}">Conhecer ${htmlAttr(p.title)} &rarr;</a>`)
    .join('\n        ');
  const label = products.length > 1 ? 'Materiais relacionados a este assunto' : 'Material relacionado a este assunto';
  return `
    <div class="related-cta">
      <div class="related-cta-text"><strong>${label}:</strong></div>
        ${links}
    </div>
`;
}

function articlePageHtml(item, slug) {
  const bodyHtml = getBodyHtml(item);
  const relatedHtml = relatedCtaHtml(item);
  let imageHtml;
  if (item.image) {
    imageHtml = `<div class="article-detail-image"><img src="${htmlAttr(item.image)}" alt="${htmlAttr(item.title)}"></div>`;
  } else {
    const coverClass = getCoverClass(slug);
    imageHtml = `<div class="article-detail-image no-image${coverClass}"><span class="cover-eyebrow">${htmlAttr(item.category)}</span><span class="cover-title">${htmlAttr(item.title)}</span></div>`;
  }

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${htmlAttr(item.title)} | Doutor Gestão</title>
<meta name="description" content="${htmlAttr(item.excerpt)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800&family=Open+Sans:wght@400;600&family=Fraunces:ital,wght@1,600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/colecao.css">
</head>
<body>

<header class="site-header">
  <div class="wrap site-header-inner">
    <a href="../index.html" class="logo">
      <img src="../assets/doutor-gestao-banner.png" alt="Doutor Gestão">
    </a>
    <nav class="main-nav" id="main-nav">
      <ul>
        <li><a href="../index.html">Home</a></li>
        <li><a href="../cursos-udemy/">Cursos na Udemy</a></li>
        <li><a href="../cursos/">Formação</a></li>
        <li><a href="../resultados/">Resultados</a></li>
        <li><a href="../artigos/" aria-current="page">Artigos</a></li>
        <li><a href="../quem-somos/">Quem Somos</a></li>
      </ul>
    </nav>
    <div class="header-actions">
      <a class="btn btn-primary" href="../cursos/">Conhecer cursos</a>
      <button class="nav-toggle" id="nav-toggle" aria-label="Abrir menu">&#9776;</button>
    </div>
  </div>
</header>

<section class="hero" style="padding:48px 0 36px">
  <div class="wrap">
    <p class="breadcrumb"><a href="../index.html">Home</a> / <a href="../artigos/">Artigos</a></p>
    <span class="eyebrow"><span class="dot"></span> ${htmlAttr(item.category)}</span>
    <h1 style="max-width:800px;margin-top:14px;font-size:clamp(1.9rem,4vw,2.8rem)">${htmlAttr(item.title)}</h1>
    <p class="article-meta" style="color:#b9c2db">${item.date}</p>
  </div>
</section>

<section class="section" style="padding-top:0">
  <div class="wrap" style="max-width:760px">
    ${imageHtml}

    <div class="article-body">
      ${bodyHtml}
    </div>
${relatedHtml}
    <div class="article-cta-box">
      <h3>Quer se aprofundar nesse assunto?</h3>
      <p>Fale com a gente no WhatsApp ou conheça nossa trilha de cursos em sistemas de gestão ISO.</p>
      <div class="cta-row">
        <a class="btn btn-primary" href="${WA_CTA_ARTIGO}" target="_blank" rel="noopener">Falar no WhatsApp</a>
        <a class="btn btn-secondary" href="../cursos/">Ver cursos</a>
      </div>
    </div>
  </div>
</section>

<footer>
  <div class="wrap foot">
    <div>
      <div class="brand">
        <img src="../assets/doutor-gestao-banner.png" alt="Doutor Gestão">
      </div>
      <small>Formação e consultoria em sistemas de gestão, ESG e certificações internacionais. Belo Horizonte – MG.</small>
    </div>
    <small>
      <a href="../resultados/" style="color:#cfd6ea">Resultados</a> ·
      <a href="../quem-somos/" style="color:#cfd6ea">Quem Somos</a> ·
      <a href="../faq/" style="color:#cfd6ea">FAQ</a> ·
      <a href="../artigos/" style="color:#cfd6ea">Artigos</a><br>
      © Doutor Gestão. Todos os direitos reservados. · professor.ronaldo@doutorgestao.com.br · Site desenvolvido por <span style="display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;background:#4F3DE8;font-family:'Fraunces',serif;font-style:italic;font-weight:600;font-size:10px;color:#fff;vertical-align:middle;line-height:1;">V</span> Vanessa Sousa · (31) 99472-5779
    </small>
  </div>
</footer>

<a class="whatsapp-float" href="${WA_CTA_ARTIGO}" target="_blank" rel="noopener" aria-label="Falar no WhatsApp">
  <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.29-1.39a9.9 9.9 0 0 0 4.75 1.21h.01c5.46 0 9.9-4.45 9.9-9.91C21.96 6.45 17.5 2 12.04 2zm5.83 14.16c-.24.68-1.39 1.3-1.93 1.38-.5.08-1.13.11-1.82-.12-.42-.13-.96-.31-1.65-.6-2.91-1.26-4.81-4.18-4.96-4.38-.15-.2-1.19-1.58-1.19-3.01s.75-2.13 1.02-2.42c.26-.29.58-.36.77-.36.2 0 .39 0 .56.01.18.01.42-.07.65.5.24.58.82 2.01.89 2.16.07.15.12.32.02.52-.09.2-.14.32-.28.5-.14.17-.29.38-.42.51-.14.14-.29.29-.12.57.16.29.72 1.19 1.55 1.93 1.07.95 1.97 1.25 2.26 1.39.29.14.46.12.63-.07.17-.2.71-.83.9-1.11.19-.29.38-.24.63-.14.26.09 1.63.77 1.91.91.29.14.48.21.55.33.07.12.07.68-.17 1.36z"/></svg>
</a>

<script>
  document.getElementById('nav-toggle').addEventListener('click', function () {
    document.getElementById('main-nav').classList.toggle('open');
  });
</script>

  <script src="/assets/tracking.js" defer></script>
</body>
</html>
`;
}

for (const item of novosItems) {
  const slug = item._slug;
  const html = articlePageHtml(item, slug);
  writeFile(path.join(root, slug, 'index.html'), html);
  console.log(`[generate] pagina gerada: /${slug}/`);
}

// ---------------------------------------------------------------------
// data/artigos-search.js (busca client-side na pagina de Artigos)
// ---------------------------------------------------------------------

const searchItems = allItems.map((i) => ({ title: i.title, link: i.link, category: i.category, date: i.date }));
const searchJs = `// Gerado automaticamente por build/generate.js a partir dos artigos (legados + novos). Nao editar a mao.\nconst ARTICLES_SEARCH_DATA = ${JSON.stringify(searchItems)};\n`;
writeFile(path.join(root, 'data', 'artigos-search.js'), searchJs);

// ---------------------------------------------------------------------
// Listagens: artigos/ (+ paginacao) e artigos/categoria/<slug>/ (+ paginacao)
// ---------------------------------------------------------------------

const PAGE_SIZE = 10;

// Mesma contagem/ordem do PowerShell: agrupa por categoria, ordena por
// quantidade (do maior pro menor), mantendo a ordem de 1a aparicao em caso
// de empate (Array.prototype.sort e estavel no Node).
function buildCategoryGroups(items) {
  const order = [];
  const counts = new Map();
  for (const it of items) {
    if (!counts.has(it.category)) { counts.set(it.category, 0); order.push(it.category); }
    counts.set(it.category, counts.get(it.category) + 1);
  }
  return order
    .map((name) => ({ name, count: counts.get(name) }))
    .sort((a, b) => b.count - a.count);
}

const categoryGroups = buildCategoryGroups(allItems);
const recentItems = allItems.slice(0, 5);
const recentListHtml = recentItems
  .map((it) => `      <li><span class="recent-dot"></span><div><a href="${htmlAttr(it.link)}">${htmlAttr(it.title)}</a><small>${it.date}</small></div></li>`)
  .join('\n');

function catListHtml(groups, rootPrefix) {
  return groups
    .map((g) => {
      const slug = getCategorySlug(g.name);
      const href = `${rootPrefix}artigos/categoria/${slug}/`;
      return `      <li><a class="cat-row" href="${href}"><span>${htmlAttr(g.name)}</span><span class="count">${g.count}</span></a></li>`;
    })
    .join('\n');
}

function cardHtml(item) {
  let thumbHtml;
  if (item.image) {
    thumbHtml = `<div class="thumb"><img src="${htmlAttr(item.image)}" alt=""></div>`;
  } else {
    const slug = item.link.replace(/^\//, '').replace(/\/$/, '');
    const coverClass = getCoverClass(slug);
    thumbHtml = `<div class="thumb no-image${coverClass}"><span class="cover-eyebrow">${htmlAttr(item.category)}</span><span class="cover-title">${htmlAttr(item.title)}</span></div>`;
  }
  return `      <a class="article-card" href="${htmlAttr(item.link)}">
        ${thumbHtml}
        <div class="body">
          <span class="tag">${htmlAttr(item.category)}</span>
          <h4>${htmlAttr(item.title)}</h4>
          <p class="excerpt">${htmlAttr(item.excerpt)}</p>
          <span class="date">${item.date}</span>
        </div>
      </a>`;
}

function getPageHref(rootPrefix, baseHref, targetPage) {
  if (targetPage === 1) return `${rootPrefix}${baseHref}`;
  return `${rootPrefix}${baseHref}page/${targetPage}/`;
}

function paginationHtml(currentPage, totalPages, rootPrefix, baseHref) {
  let out = '<nav class="pagination" aria-label="Paginação de artigos">\n';
  if (currentPage > 1) {
    out += `  <a href="${getPageHref(rootPrefix, baseHref, currentPage - 1)}" class="page-prev">&larr; Anterior</a>\n`;
  } else {
    out += '  <span class="page-prev disabled">&larr; Anterior</span>\n';
  }
  for (let i = 1; i <= totalPages; i++) {
    if (i === currentPage) {
      out += `  <span class="page-num current">${i}</span>\n`;
    } else {
      out += `  <a href="${getPageHref(rootPrefix, baseHref, i)}" class="page-num">${i}</a>\n`;
    }
  }
  if (currentPage < totalPages) {
    out += `  <a href="${getPageHref(rootPrefix, baseHref, currentPage + 1)}" class="page-next">Próxima &rarr;</a>\n`;
  } else {
    out += '  <span class="page-next disabled">Próxima &rarr;</span>\n';
  }
  out += '</nav>';
  return out;
}

const WA_CTA_LISTAGEM = 'https://wa.me/5531996150785?text=Ol%C3%A1!%20Vi%20um%20artigo%20no%20site%20e%20gostaria%20de%20saber%20mais.';

function listingShell({ titleTag, metaDescription, heroBreadcrumbExtra, heroEyebrow, heroH1, heroH1Clamp, heroSub, searchPlaceholder, cardsHtml, paginationHtmlStr, rootPrefix }) {
  const cssHref = `${rootPrefix}styles.css`;
  const artigosHref = `${rootPrefix}artigos/`;
  const catList = catListHtml(categoryGroups, rootPrefix);

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${titleTag}</title>
<meta name="description" content="${metaDescription}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800&family=Open+Sans:wght@400;600&family=Fraunces:ital,wght@1,600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${cssHref}">
</head>
<body>

<header class="site-header">
  <div class="container">
    <a href="${rootPrefix}index.html" class="logo">
      <img src="${rootPrefix}assets/doutor-gestao-banner.png" alt="Doutor Gestão">
    </a>
    <nav class="main-nav" id="main-nav">
      <ul>
        <li><a href="${rootPrefix}index.html">Home</a></li>
        <li><a href="${rootPrefix}cursos-udemy/">Cursos na Udemy</a></li>
        <li><a href="${rootPrefix}cursos/">Formação</a></li>
        <li><a href="${rootPrefix}resultados/">Resultados</a></li>
        <li><a href="${artigosHref}" aria-current="page">Artigos</a></li>
        <li><a href="${rootPrefix}quem-somos/">Quem Somos</a></li>
      </ul>
    </nav>
    <div class="header-actions">
      <a class="btn btn-primary" href="${rootPrefix}cursos/">Conhecer cursos</a>
      <button class="nav-toggle" id="nav-toggle" aria-label="Abrir menu">☰</button>
    </div>
  </div>
</header>

<section class="hero" style="padding:40px 0;text-align:center;">
  <div class="container" style="grid-template-columns:1fr;">
    <div class="hero-copy" style="max-width:680px;margin:0 auto;">
      <p class="breadcrumb"><a href="${rootPrefix}index.html">Home</a> / ${heroBreadcrumbExtra}</p>
      <span class="hero-eyebrow">${heroEyebrow}</span>
      <h1 style="font-size:clamp(${heroH1Clamp});">${heroH1}</h1>
      <p class="hero-sub" style="max-width:600px;margin:0 auto;">${heroSub}</p>
    </div>
  </div>
</section>

<section class="section" style="padding-top:0;">
  <div class="container">
    <div class="articles-layout">
      <main>
        <div class="article-grid article-grid-2">
${cardsHtml}
        </div>

        ${paginationHtmlStr}
      </main>

      <aside class="sidebar">
        <div class="side-banner">
          <span class="eyebrow-b">Curso em destaque</span>
          <h4>Kit de Auditoria Interna ISO 9001:2026</h4>
          <p>Prepare sua empresa para a nova versão da norma com auditoria interna guiada.</p>
          <a class="btn" href="${rootPrefix}kit-auditoria-interna-iso-9001-2026/">Conhecer o kit</a>
        </div>

        <div class="side-card side-card-search">
          <h3>Buscar artigos</h3>
          <div class="search-results-wrap">
            <input type="search" id="article-search" class="course-search-input" placeholder="${searchPlaceholder}" aria-label="Buscar artigo" autocomplete="off">
            <div class="search-results-dropdown" id="article-search-results"></div>
          </div>
        </div>

        <div class="side-card">
          <h3>Categorias</h3>
          <ul class="cat-list">
${catList}
          </ul>
        </div>

        <div class="side-card">
          <h3>Recentes</h3>
          <ul class="recent-list">
${recentListHtml}
          </ul>
        </div>
      </aside>
    </div>
  </div>
</section>

<section class="final-cta">
  <div class="container">
    <h2>Quer aprender na prática?</h2>
    <p>Do artigo à formação completa — conheça o curso de Auditor Interno ISO 9001.</p>
    <a class="btn btn-primary" href="${rootPrefix}curso-auditor-interno-iso-9001-2015/">Ver curso</a>
  </div>
</section>

<footer class="site-footer">
  <div class="container">
    <div class="footer-logo-feature">
      <img src="${rootPrefix}assets/doutor-gestao-banner.png" alt="Doutor Gestão">
    </div>
    <div class="footer-grid">
      <div>
        <p style="font-size:13px;">Formação e consultoria em sistemas de gestão, ESG e certificações internacionais. Belo Horizonte – MG.</p>
      </div>
      <div>
        <h4>Institucional</h4>
        <ul>
          <li><a href="${rootPrefix}resultados/">Resultados</a></li>
          <li><a href="${rootPrefix}quem-somos/">Quem Somos</a></li>
          <li><a href="${rootPrefix}faq/">FAQ</a></li>
          <li><a href="${artigosHref}">Artigos</a></li>
        </ul>
      </div>
      <div>
        <h4>Legal</h4>
        <ul>
          <li><a href="/politica-de-cookie/">Política de Cookies</a></li>
          <li><a href="/politica-de-privacidade/">Política de Privacidade</a></li>
          <li><a href="/termos-e-condicoes/">Termos e Condições</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© Doutor Gestão. Todos os direitos reservados.</span>
      <span>professor.ronaldo@doutorgestao.com.br</span>
      <span>Site desenvolvido por <span style="display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;background:#4F3DE8;font-family:'Fraunces',serif;font-style:italic;font-weight:600;font-size:10px;color:#fff;vertical-align:middle;line-height:1;">V</span> Vanessa Sousa · (31) 99472-5779</span>
    </div>
  </div>
</footer>

<a class="whatsapp-float" href="${WA_CTA_LISTAGEM}" target="_blank" rel="noopener" aria-label="Falar no WhatsApp">
  <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.29-1.39a9.9 9.9 0 0 0 4.75 1.21h.01c5.46 0 9.9-4.45 9.9-9.91C21.96 6.45 17.5 2 12.04 2zm5.83 14.16c-.24.68-1.39 1.3-1.93 1.38-.5.08-1.13.11-1.82-.12-.42-.13-.96-.31-1.65-.6-2.91-1.26-4.81-4.18-4.96-4.38-.15-.2-1.19-1.58-1.19-3.01s.75-2.13 1.02-2.42c.26-.29.58-.36.77-.36.2 0 .39 0 .56.01.18.01.42-.07.65.5.24.58.82 2.01.89 2.16.07.15.12.32.02.52-.09.2-.14.32-.28.5-.14.17-.29.38-.42.51-.14.14-.29.29-.12.57.16.29.72 1.19 1.55 1.93 1.07.95 1.97 1.25 2.26 1.39.29.14.46.12.63-.07.17-.2.71-.83.9-1.11.19-.29.38-.24.63-.14.26.09 1.63.77 1.91.91.29.14.48.21.55.33.07.12.07.68-.17 1.36z"/></svg>
</a>

<script src="${rootPrefix}data/artigos-search.js"></script>
<script>
  document.getElementById('nav-toggle').addEventListener('click', function () {
    document.getElementById('main-nav').classList.toggle('open');
  });

  (function () {
    var input = document.getElementById('article-search');
    var dropdown = document.getElementById('article-search-results');

    function escapeHtml(s) {
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function render(term) {
      if (term === '') {
        dropdown.classList.remove('is-open');
        dropdown.innerHTML = '';
        return;
      }
      var matches = ARTICLES_SEARCH_DATA.filter(function (a) {
        return a.title.toLowerCase().indexOf(term) !== -1;
      }).slice(0, 8);

      if (matches.length === 0) {
        dropdown.innerHTML = '<div class="search-empty">Nenhum artigo encontrado.</div>';
      } else {
        dropdown.innerHTML = matches.map(function (a) {
          return '<a class="search-result-item" href="' + a.link + '">' +
            '<div class="search-result-title">' + escapeHtml(a.title) + '</div>' +
            '<div class="search-result-meta">' + escapeHtml(a.category) + ' · ' + escapeHtml(a.date) + '</div>' +
          '</a>';
        }).join('');
      }
      dropdown.classList.add('is-open');
    }

    input.addEventListener('input', function () {
      render(input.value.trim().toLowerCase());
    });

    document.addEventListener('click', function (e) {
      if (!e.target.closest('.search-results-wrap')) {
        dropdown.classList.remove('is-open');
      }
    });
  })();
</script>

</body>
</html>
`;
}

// --- Listagem geral (artigos/ + paginacao) ---

const totalItems = allItems.length;
const totalPages = Math.ceil(totalItems / PAGE_SIZE);
let listingPagesWritten = 0;

for (let page = 1; page <= totalPages; page++) {
  const startIdx = (page - 1) * PAGE_SIZE;
  const pageItems = allItems.slice(startIdx, startIdx + PAGE_SIZE);
  const cardsHtml = pageItems.map(cardHtml).join('\n');
  const isFirst = page === 1;
  const rootPrefix = isFirst ? '../' : '../../../';
  const pagHtml = paginationHtml(page, totalPages, rootPrefix, 'artigos/');
  const titleSuffix = isFirst ? '' : ` — Página ${page}`;

  const html = listingShell({
    titleTag: `Artigos sobre Gestão, Qualidade e Normas ISO${titleSuffix} | Doutor Gestão`,
    metaDescription: `Artigos práticos sobre ISO 9001, 14001, 45001, gestão da qualidade, ESG e segurança do trabalho, escritos pelo Prof. Ronaldo Veloso. Página ${page} de ${totalPages}.`,
    heroBreadcrumbExtra: 'Artigos',
    heroEyebrow: 'Conteúdo gratuito',
    heroH1: 'Artigos Doutorgestão',
    heroH1Clamp: '34px,5.5vw,54px',
    heroSub: `Conteúdo prático, direto de quem audita. ${totalItems} artigos publicados — página ${page} de ${totalPages}.`,
    searchPlaceholder: `Buscar entre os ${totalItems} artigos...`,
    cardsHtml,
    paginationHtmlStr: pagHtml,
    rootPrefix,
  });

  const outPath = isFirst
    ? path.join(root, 'artigos', 'index.html')
    : path.join(root, 'artigos', 'page', String(page), 'index.html');
  writeFile(outPath, html);
  listingPagesWritten++;
}

// --- Listagens por categoria (artigos/categoria/<slug>/ + paginacao) ---

let categoryPagesWritten = 0;

for (const group of categoryGroups) {
  const categoryName = group.name;
  const categorySlug = getCategorySlug(categoryName);
  const categoryItems = allItems.filter((it) => it.category === categoryName);
  const catTotalItems = categoryItems.length;
  const catTotalPages = Math.ceil(catTotalItems / PAGE_SIZE);

  for (let page = 1; page <= catTotalPages; page++) {
    const startIdx = (page - 1) * PAGE_SIZE;
    const pageItems = categoryItems.slice(startIdx, startIdx + PAGE_SIZE);
    const cardsHtml = pageItems.map(cardHtml).join('\n');
    const isFirst = page === 1;
    const rootPrefix = isFirst ? '../../../' : '../../../../../';
    const baseHref = `artigos/categoria/${categorySlug}/`;
    const pagHtml = paginationHtml(page, catTotalPages, rootPrefix, baseHref);
    const titleSuffix = isFirst ? '' : ` — Página ${page}`;
    const artigosHref = `${rootPrefix}artigos/`;

    const html = listingShell({
      titleTag: `${htmlAttr(categoryName)} — Artigos${titleSuffix} | Doutor Gestão`,
      metaDescription: `Artigos sobre ${htmlAttr(categoryName)}. ${catTotalItems} artigos publicados — página ${page} de ${catTotalPages}.`,
      heroBreadcrumbExtra: `<a href="${artigosHref}">Artigos</a> / ${htmlAttr(categoryName)}`,
      heroEyebrow: 'Categoria',
      heroH1: htmlAttr(categoryName),
      heroH1Clamp: '30px,5vw,46px',
      heroSub: `${catTotalItems} artigos nessa categoria — página ${page} de ${catTotalPages}. <a href="${artigosHref}">Ver todos os artigos &rarr;</a>`,
      searchPlaceholder: 'Buscar entre os artigos...',
      cardsHtml,
      paginationHtmlStr: pagHtml,
      rootPrefix,
    });

    const outPath = isFirst
      ? path.join(root, 'artigos', 'categoria', categorySlug, 'index.html')
      : path.join(root, 'artigos', 'categoria', categorySlug, 'page', String(page), 'index.html');
    writeFile(outPath, html);
    categoryPagesWritten++;
  }
}

console.log(`[generate] ${listingPagesWritten} pagina(s) de listagem geral + ${categoryPagesWritten} pagina(s) de categoria.`);

// ---------------------------------------------------------------------
// sitemap.xml
// ---------------------------------------------------------------------

const BASE_URL = 'https://doutorgestao.com.br';

// Paginas institucionais e de produto: mesma lista do build-sitemap.ps1.
// Ao criar uma pagina de produto nova (fora do fluxo de artigos), adicione
// aqui tambem (ou peça pra eu atualizar).
const STATIC_URLS = [
  { loc: `${BASE_URL}/`, lastmod: '2026-10-30', changefreq: 'weekly', priority: '1.0' },
  { loc: `${BASE_URL}/cursos/`, lastmod: '2026-10-29', changefreq: 'monthly', priority: '0.9' },
  { loc: `${BASE_URL}/cursos-udemy/`, lastmod: '2026-12-01', changefreq: 'monthly', priority: '0.6' },
  { loc: `${BASE_URL}/resultados/`, lastmod: '2026-10-23', changefreq: 'monthly', priority: '0.6' },
  { loc: `${BASE_URL}/quem-somos/`, lastmod: '2026-10-30', changefreq: 'monthly', priority: '0.5' },
  { loc: `${BASE_URL}/faq/`, lastmod: '2026-10-23', changefreq: 'monthly', priority: '0.5' },
];

const PRODUCT_PATHS = [
  { path: 'amostra-iso-37001/', date: '2026-10-03' },
  { path: 'amostra-iso-37301/', date: '2026-10-02' },
  { path: 'amostra-sgi-9001-14001-45001/', date: '2026-10-26' },
  { path: 'biblioteca-de-nrs-18-kits/', date: '2026-12-29' },
  { path: 'colecao-curso-iso-45001/', date: '2026-10-13' },
  { path: 'colecao-curso-iso-9001-2015/', date: '2026-10-30' },
  { path: 'colecao-iso-14001-2026/', date: '2026-10-29' },
  { path: 'colecao-iso-37001-2025/', date: '2026-10-13' },
  { path: 'colecao-iso-37301-2021/', date: '2026-10-02' },
  { path: 'colecao-iso-9001-2026/', date: '2026-10-29' },
  { path: 'colecao-sgi-9001-14001-45001/', date: '2026-10-26' },
  { path: 'combo-alto-risco-nr20-nr33-nr35/', date: '2026-12-29' },
  { path: 'combo-kit-nr1-e-analise-critica-pgr/', date: '2026-12-19' },
  { path: 'combo-maquinas-e-eletricidade-nr10-nr12/', date: '2026-12-29' },
  { path: 'combo-obra-nr18-nr24/', date: '2026-12-29' },
  { path: 'combo-saude-e-agentes-nr7-nr9-nr15/', date: '2026-12-29' },
  { path: 'como-se-tornar-auditor-iso/', date: '2026-10-23' },
  { path: 'curso-auditor-interno-iso-9001-2015/', date: '2026-10-30' },
  { path: 'curso-iso-45001-2024-interpretacao-aplicacao/', date: '2026-11-11' },
  { path: 'ebook-iso-37001-antissuborno/', date: '2026-10-23' },
  { path: 'ebook-iso-37301-compliance/', date: '2026-10-23' },
  { path: 'ebook-iso-9001-2026-transicao/', date: '2026-10-29' },
  { path: 'kit-analise-critica-pgr/', date: '2026-12-19' },
  { path: 'kit-auditoria-interna-iso-14001-2026/', date: '2026-10-29' },
  { path: 'kit-auditoria-interna-iso-45001/', date: '2026-10-23' },
  { path: 'kit-auditoria-interna-iso-9001-2026/', date: '2026-10-15' },
  { path: 'kit-ferramentas-qualidade-8d/', date: '2026-12-17' },
  { path: 'kit-ferramentas-qualidade-masp/', date: '2026-12-17' },
  { path: 'kit-ferramentas-qualidade-masp-e-8d/', date: '2026-12-17' },
  { path: 'kit-implementacao-iso-14001-2026-iniciantes/', date: '2027-01-02' },
  { path: 'kit-implementacao-iso-9001-2026/', date: '2027-01-01' },
  { path: 'kit-investigacao-acidentes-de-trabalho/', date: '2026-12-23' },
  { path: 'kit-nr1-riscos-psicossociais-pgr/', date: '2026-12-23' },
  { path: 'kit-nr5-cipa-assedio/', date: '2026-12-23' },
  { path: 'kit-nr6-gestao-epi/', date: '2026-12-23' },
  { path: 'kit-nr7-pcmso-pgr/', date: '2026-12-23' },
  { path: 'kit-nr9-agentes-fisicos-quimicos-biologicos/', date: '2026-12-23' },
  { path: 'kit-nr10-nova-nr10-pgr/', date: '2026-12-23' },
  { path: 'kit-nr11-empilhadeiras-pontes-armazenagem/', date: '2026-12-23' },
  { path: 'kit-nr12-maquinas-e-equipamentos/', date: '2026-12-23' },
  { path: 'kit-nr13-caldeiras-vasos/', date: '2026-12-23' },
  { path: 'kit-nr15-insalubridade-laudo/', date: '2026-12-23' },
  { path: 'kit-nr17-ergonomia-pgr/', date: '2026-12-23' },
  { path: 'kit-nr18-pgr-da-obra/', date: '2026-12-23' },
  { path: 'kit-nr20-inflamaveis-combustiveis/', date: '2026-12-23' },
  { path: 'kit-nr-24-condicoes-sanitarias/', date: '2026-12-23' },
  { path: 'kit-nr33-espaco-confinado/', date: '2026-12-23' },
  { path: 'kit-nr35-trabalho-em-altura/', date: '2026-12-23' },
  { path: 'kit-satisfacao-do-cliente/', date: '2026-12-30' },
  { path: 'laboratorio-decisoes-antissuborno/', date: '2026-10-13' },
];

const urls = [...STATIC_URLS];
for (const p of PRODUCT_PATHS) {
  urls.push({ loc: `${BASE_URL}/${p.path}`, lastmod: p.date, changefreq: 'monthly', priority: '0.8' });
}

const today = todayISO();
urls.push({ loc: `${BASE_URL}/artigos/`, lastmod: today, changefreq: 'daily', priority: '0.9' });
for (const g of categoryGroups) {
  const slug = getCategorySlug(g.name);
  urls.push({ loc: `${BASE_URL}/artigos/categoria/${slug}/`, lastmod: today, changefreq: 'weekly', priority: '0.5' });
}
for (const item of allItems) {
  urls.push({ loc: `${BASE_URL}${item.link}`, lastmod: item.dateSort, changefreq: 'monthly', priority: '0.6' });
}

let sitemapXml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
for (const u of urls) {
  sitemapXml += `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>\n`;
}
sitemapXml += '</urlset>\n';

writeFile(path.join(root, 'sitemap.xml'), sitemapXml);
console.log(`[generate] sitemap.xml com ${urls.length} URLs.`);

console.log('[generate] OK.');
