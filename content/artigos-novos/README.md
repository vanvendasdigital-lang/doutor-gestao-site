Esta pasta é gerenciada pelo painel de publicação em `/admin`.

Cada artigo criado pelo cliente pelo painel vira um arquivo `.json` aqui.
O script `build/generate.js` lê esses arquivos (junto com os 198 artigos
legados em `data/artigos-data.json`) a cada deploy no Netlify e gera:

- a página individual de cada artigo novo
- as listagens (`artigos/`, `artigos/categoria/<slug>/`, com paginação)
- `data/artigos-search.js`
- `sitemap.xml`

Não é necessário editar os arquivos desta pasta a mão — use o painel em
`doutorgestao.com.br/admin`.
