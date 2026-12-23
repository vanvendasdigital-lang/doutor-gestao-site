# Rastreio dos cliques e vendas que vêm dos artigos – Doutor Gestão

Gerado em 23/12/2026. Para a Vanessa aplicar no projeto do site (Netlify), junto com a revisão dos artigos.

## Por que não usar utm nos links dos artigos

O site já tem o Google Analytics 4 (G-P6B2BVSD23), o Meta Pixel e o Clarity, carregados pelo arquivo `assets/tracking.js` depois que o visitante aceita os cookies. Esse arquivo também repassa os parâmetros utm da página para os botões de checkout da Greenn.

Se o link do artigo levasse utm, o GA4 trataria o clique como uma visita nova, vinda de uma "campanha". A origem verdadeira (Google, WhatsApp, Instagram) se perderia. Por isso o link do artigo usa um parâmetro próprio: `?origem=artigo&artigo=ENDERECO-DO-ARTIGO`. O GA4 registra o parâmetro no endereço da página, mas não muda a origem da visita.

Exemplo:
`https://doutorgestao.com.br/kit-nr1-riscos-psicossociais-pgr/?origem=artigo&artigo=iso-45001-e-o-bem-estar-no-trabalho`

## O que acrescentar em assets/tracking.js

Acrescente as duas funções abaixo dentro do bloco `(function () { ... })()`, logo depois da função `applyUtmToCheckoutLinks`. Chame `applyArticleOrigin()` no mesmo ponto em que `applyUtmToCheckoutLinks()` é chamada (depois dela) e `trackArticleCtaClicks()` uma vez, ao carregar a página.

```js
  // Visitante que chegou à página de vendas por um artigo do blog:
  // leva a origem até o checkout da Greenn (utm só no link de checkout, não no GA4).
  function applyArticleOrigin() {
    var params = new URLSearchParams(location.search);
    var origem = params.get('origem');
    var artigo = params.get('artigo') || '';
    if (origem === 'artigo') {
      try { sessionStorage.setItem('dg_artigo', artigo || '(sem-nome)'); } catch (e) {}
    }
    var salvo = null;
    try { salvo = sessionStorage.getItem('dg_artigo'); } catch (e) {}
    if (!salvo) return;
    document.querySelectorAll('a[href*="payfast.greenn.com.br"]').forEach(function (a) {
      var u = new URL(a.href);
      u.searchParams.set('utm_source', 'site');
      u.searchParams.set('utm_medium', 'artigo');
      u.searchParams.set('utm_content', salvo);
      a.href = u.toString();
    });
  }

  // Clique na chamada do produto dentro do artigo: evento no GA4.
  function trackArticleCtaClicks() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a.cta-produto-artigo') : null;
      if (!a || typeof window.gtag !== 'function') return;
      window.gtag('event', 'clique_produto_artigo', {
        artigo: location.pathname,
        produto: new URL(a.href).pathname
      });
    });
  }
```

Não mude o resto do arquivo. A campanha de cada produto (utm_campaign, por exemplo kit-nr1) continua a que já está no botão de checkout de cada página de vendas.

## Como o Prof. vê os resultados

1. **Cliques nos artigos (GA4):** Relatórios > Engajamento > Eventos > `clique_produto_artigo`. Para ver o artigo e o produto em colunas, cadastre em Administrador > Definições personalizadas duas dimensões de evento: `artigo` e `produto`. Se quiser contar como conversão, marque o evento como evento principal (key event).
2. **Visitas às páginas de vendas vindas de artigos (GA4):** Explorar > Exploração livre, dimensão "Local da página" (page_location), filtro "contém origem=artigo".
3. **Vendas (Greenn):** nos relatórios de vendas/UTM da Greenn, filtre utm_medium = artigo. O utm_content mostra de qual artigo veio a venda, e o utm_campaign mostra o produto.

O GA4 só registra quem aceitou os cookies. A Greenn registra todas as vendas, por isso o número de vendas vem da Greenn.

## E o Google Search Console?

O Search Console não cria código de rastreio: ele mostra como as páginas aparecem na busca do Google (impressões, cliques, posição). Ele continua útil para ver quais artigos trazem visitas do Google. O rastreio dos cliques e das vendas é feito pelo GA4 e pela Greenn, como acima.
