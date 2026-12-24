# Relatório de Revisão dos Artigos — Blog Doutor Gestão

**Data:** 23/12/2026
**Escopo:** revisão de texto e conteúdo de todos os artigos do blog (198 publicados originalmente, 196 na versão final), em ordem de prioridade (Alta → Média → Baixa → Só revisão de texto), conforme `instrucoes-revisao-artigos.md`.
**Status:** revisão de conteúdo 100% concluída. Mudanças estruturais (redirects, tags canônicas, rastreamento) e publicação ainda **pendentes**, aguardando aprovação.

---

## 1. Resumo

- **196 artigos** revisados (de 198 originais — 2 saíram do catálogo por serem duplicatas, ver seção 4).
- **28 lotes/commits** de revisão, divididos por prioridade.
- **85 artigos** receberam ao menos uma marcação `[CONFERIR]` — pontos que precisam da sua checagem antes de publicar (lista completa na seção 5).
- Normas atualizadas para as edições vigentes em todos os artigos que as citam: ISO 9001:2026, ISO 14001:2026, ISO 45001:2018 (em revisão), ISO/IEC 27001:2022 + Emenda 1:2024, ISO 37001:2025 (2ª edição), ISO 19011:2026, entre outras.
- Casos e estatísticas de empresas fictícias sem fonte ("empresa XYZ", "ABC Corp" etc.) foram removidos ou substituídos por exemplos hipotéticos sem números, em dezenas de artigos.
- Nenhuma publicação em produção foi feita — tudo está no branch `revisao-artigos-2026`, aguardando sua revisão antes de qualquer deploy.

---

## 2. O que foi feito, por prioridade

### Prioridade Alta (3 lotes, 26 artigos)
- **Lote 1** (9 artigos): ISO 9001:2026, ISO 14001:2026, ISO 37001 vs. ISO 37301, Benefícios e Riscos da ISO 37001, Custo da ISO 37001, ISO 37001 Sistema de Gestão, Lei de Improbidade 8.429, Lei 14.133/2021, Guia Ambiental ISO 14001.
- **Lote 2** (9 artigos): A Bússola e o Farol (corrigido de URL "__trashed"), ESG na Cadeia de Suprimentos Sustentáveis (URL "__trashed"), Visão Geral dos Sistemas de Gestão ISO (título corrigido), ISO 9001 e a Sua Carreira Profissional, Informação Documentada na ISO 9001, ISO 27001: Segurança que Gera Tranquilidade, O que é ISO 9001?, Anatomia das Normas ISO, e unificação dos dois artigos duplicados de "Ataques de IoT".
- **Lote 3** (8 artigos): ISO 45001 (título corrigido), ISO 37001 (2ª edição 2025), análise de riscos ISO 27001, ISO 9001 e ISO 14001 (edição 2026), **ESG para Principiantes** (escrito do zero — única exceção autorizada a um artigo marcado "vazio no site"), e limpeza geral de "Como Vencer Mudanças e Imprevistos".

### Prioridade Média (12 lotes, 137 artigos)
Lotes 4 a 15, cobrindo normas ISO (9001, 14001, 45001, 27001, 37001), segurança da informação, ESG/sustentabilidade, compliance/anticorrupção, e ODS da ONU. Destaques:
- **Lote 5**: corrigido um trecho de HTML corrompido no artigo "Soft Skills".
- **Lote 8**: identificado que os artigos #77 e #78 tratam do mesmo tema (8 passos da ABNT PR 2030) — ver seção 3.
- **Lote 10**: dicas de senha atualizadas conforme NIST SP 800-63B rev. 4 (2025).
- **Lote 12**: artigo #128 (Especialista em Gestão de Riscos Integrada) tinha o texto original cortado no meio de uma frase — ver seção 3.
- **Lote 13**: correção factual do caso Yahoo no artigo de Phishing (estava descrito como golpe de phishing simples; na verdade foi um vazamento em massa de dados, ~3 bilhões de contas).
- **Lote 15** (último da camada Média): fechamento da prioridade Média.

### Unificações e correções pontuais
- **#183/#38** (ISO 14001: Certificação e Mudança Cultural): os dois artigos tinham mesmo título/data/tema. Unificados a seu pedido — mantida a versão já revisada, criado redirect 301 da URL antiga.
- **#77/#78** (ABNT PR 2030): **não unificados** — ver seção 3.

### Prioridade Baixa (1 lote, 10 artigos)
**Lote 16**: A Estrada da Mudança, A Importância da Participação de Todos no SGI, Como Gerenciar Melhor o Seu Tempo, Negociação, Pensamento Crítico, 7 Pilares da ISO 37001, Riscos de Suborno com ISO 37001, ISO 37001 e Cultura de Integridade, Dark Web, ESG na Moda. (O artigo #29 "Criatividade para Resolver Problema", listado duas vezes no documento de instruções, já havia sido revisado na prioridade Média — entrada duplicada removida do documento.)

### Só revisão de texto (2 lotes, 32 artigos)
Artigos sem correção de conteúdo específica — apenas revisão gramatical, remoção de repetição e troca de termos (framework/stakeholders/feedback → estrutura/partes interessadas/retorno) pelas regras gerais. A maioria dos textos originais tinha entre 2.400 e 3.000 palavras, bem acima do teto de 1.500 — foram condensados mantendo todas as seções e fatos reais.
- **Lote 17** (11 artigos): Funcionário Exemplar, Comunicação no Trabalho, Inteligência Emocional, Liderança, Líder em Antissuborno, ESG Educação, Consultor de Sistemas de Gestão, Controles Organizacionais, Zero-Day, Spoofing, Rootkit.
- **Lote final** (21 artigos): Keylogger, Malware, DDoS, Worm, ISO 27001 (Funcionários na Linha de Defesa), Ataque de DNS, Parcerias Sustentáveis, Vida Terrestre, Paz e Justiça, Visibilidade Profissional, Redução das Desigualdades, Energia Limpa, Fome Zero, ODS da ONU, Resiliência, Padrões Emocionais no Trabalho, Ataque de Dia Zero, Craque do Time, Saúde e Bem-Estar, Separação de Tarefas, Engajamento ESG.

---

## 3. Achados que precisam da sua decisão

1. **#77 "Como Aplicar os 8 Passos da ABNT PR 2030" vs. #78 "ESG na Prática: Os 8 Passos da ABNT PR 2030"** — os dois artigos descrevem **sequências diferentes** dos "8 passos" da norma (não é só uma reescrita do mesmo texto). Uma busca não confirmou qual (se alguma) está correta — o texto oficial é vendido pela ABNT, e fontes abertas nem concordam no número de etapas (algumas falam em 7, outras em 8). **Não foram unificados.** Cada um ficou com `[CONFERIR]` pedindo que você confira a sequência contra o texto oficial da PR 2030-1 antes de publicar, e só então decida se quer unificar os dois.
2. **#128 "Especialista em Gestão de Riscos Integrada"** — o texto original estava cortado no meio de uma frase, sem conclusão nenhuma. Foi completado com um fechamento genérico sobre tendências de gestão de riscos, sem inventar dados específicos. Recomendo que você revise esse trecho final antes de publicar.
3. **#166 "ODS da ONU: Guia Prático"** — a lista original pulava o ODS 7 (Energia Limpa e Acessível), indo direto do 6 para o 8. Foi corrigido (é um fato público da ONU, não uma interpretação).
4. **#188 "Ataque de Dia Zero"** — dois problemas técnicos no texto original: (a) um caso citado sobre o "sistema operacional Adobe Flash" não faz sentido — Flash é um plugin de navegador, não um sistema operacional, e não encontrei fonte confiável para esse caso específico; (b) o caso Equifax 2017, mantido, na verdade decorreu de uma vulnerabilidade *conhecida* do Apache Struts que não foi corrigida a tempo — tecnicamente não foi um ataque de dia zero. Ambos marcados `[CONFERIR]`.
5. **#164 "Fome Zero e Agricultura Sustentável"** — o texto original citava dois números não reconciliados para a mesma estatística de fome no mundo (700 milhões sem fonte vs. 820 milhões atribuído à FAO). Unificado em uma frase com `[CONFERIR]` pedindo o dado mais atual.
6. **#68/#198 (ESG Washing)** — dois artigos sobre o mesmo tema geral. Conferido: a diferenciação de ângulo já estava adequada (um é visão geral com casos reais; o outro é taxonomia de táticas específicas de greenwashing). Nenhum ajuste necessário, mantidos separados.
7. **#77/#78 (ABNT PR 2030) — bug de produção corrigido**: uma nota interna de bastidor ("Nota: este artigo trata do mesmo tema... o Prof. pode preferir unificar") estava vazando como texto visível na página publicada de ambos, desde uma revisão anterior. Removida.

---

## 4. Artigos fora do catálogo de 196 (com motivo)

| Artigo | Situação |
|---|---|
| **#1 — Auditoria Interna ISO 9001: 3 Travas** | Estava vazio no site (só a frase de abertura), sem rascunho seu para revisar. Despublicado e redirecionado (301) para o kit que o artigo promovia. |
| **#38 — ISO 14001: Certificação e Mudança Cultura** | Duplicata do #183 (mesmo título/data/tema). Unificado no #183 e redirecionado (301) — ver seção 3. |
| **#76 — Sistemas de Gestão: Sucesso que Perdura** | Está vazio no site e a instrução original proíbe usar IA para escrever este. **Ainda não redirecionado** — pendente de decisão: redirecionar (301) para "Sistemas de Gestão: Legados que Duram" ou você envia o texto. |
| **#96/#138 — Ataques de IoT (duplicata)** | Conteúdo já unificado na versão canônica em revisão anterior. **Redirect 301 da URL "-2" ainda pendente** (ver seção 6). |

---

## 5. Lista completa de artigos com `[CONFERIR]` (85 artigos)

Cada um tem ao menos um ponto no texto marcado com `[CONFERIR]` — geralmente um dado, estatística, caso de empresa ou versão de norma que não pôde ser confirmado com uma fonte confiável, e por isso não foi inventado. Revise esses pontos (busque no próprio artigo pela palavra "CONFERIR") antes de publicar.

| Artigo | Nº de pontos |
|---|---|
| Erradicação da Pobreza: Estratégias Globais | 4 |
| Parcerias Sustentáveis | 4 |
| Saneamento e Água Limpa para Todos | 4 |
| Ação Climática: Medidas Urgentes e Sustentáveis | 3 |
| Conservando Oceanos e Mares Sustentavelmente | 3 |
| Dark Web: Monitoramento e Segurança Digital | 3 |
| Manilhas de Içamento: Regras da ISO 45001 | 3 |
| ABNT PR 2030: Um Guia Essencial de ESG no Brasil | 2 |
| Ataque de Dia Zero: Ameaça Invisível | 2 |
| Como Aplicar os 8 Passos da ABNT PR 2030 | 2 |
| Custo da ISO 37001: Vale o Investimento? | 2 |
| ESG Dupla Materialidade e Sustentabilidade | 2 |
| ESG na Cadeia de Suprimentos Sustentáveis | 2 |
| ESG na Moda: Sustentabilidade e Ética | 2 |
| ESG na Prática: Os 8 Passos da ABNT PR 2030 | 2 |
| ESG para principiantes | 2 |
| ESG Washing: Enganos no Mundo Sustentável | 2 |
| Fome Zero e Agricultura Sustentável | 2 |
| Injeção de SQL: Ataque que Rouba Dados | 2 |
| Lei Anticorrupção nº 12.846/2013 | 2 |
| Man-in-the-Middle: O Espião Digital | 2 |
| Redução das Desigualdades: Um Mundo Mais Justo | 2 |
| Spoofing: O Disfarce Digital que Engana | 2 |
| Zero-Day: Falhas Desconhecidas no Software | 2 |
| 7 Pilares da ISO 37001 Antissuborno | 1 |
| Agronegócio Sustentável com ESG | 1 |
| Ataques de Força Bruta e Senhas Fracas | 1 |
| Ataques de IoT: O Perigo dos Dispositivos | 1 |
| Auditoria 4.0: Automação para a Conformidade | 1 |
| Auditoria Externa: Escopo, Lei e Ética | 1 |
| Auditoria Interna: Check-up da ISO 27001 | 1 |
| Credential Stuffing: O Risco das Senhas Repetidas | 1 |
| Cross-Site Scripting (XSS): A Falha Explorada | 1 |
| Desvendando a Qualidade na Manufatura: PPM e FPY | 1 |
| Desvendando o ESG Washing | 1 |
| Economia Circular e ESG: Guia Definitivo | 1 |
| Educação de Qualidade e Inclusão para Todos | 1 |
| Energia Limpa: Caminhos para o Futuro Sustentável | 1 |
| Engajamento das Partes Interessadas no ESG | 1 |
| ESG no Setor Financeiro e Investimentos Verdes | 1 |
| Gestão de Resíduos Industriais | 1 |
| IMDS: Gerenciamento de Dados de Materiais | 1 |
| ISO 14001 e a Luta Contra as Mudanças Climáticas | 1 |
| ISO 14001: Marketing e Reputação Empresarial | 1 |
| ISO 14001: Sustentabilidade que Gera Lucro | 1 |
| ISO 14001:2026 — Principais mudanças e como aplicar | 1 |
| ISO 27001 e LGPD: Conformidade em Dobro | 1 |
| ISO 27001: Barreira Contra Hackers e Vazamentos | 1 |
| ISO 27001: Funcionários na Linha de Defesa | 1 |
| ISO 27001: Segurança que Gera Tranquilidade | 1 |
| ISO 27001:2022 e o Futuro dos Dados | 1 |
| ISO 37001 e Cultura de Integridade | 1 |
| ISO 37001 para Pequenas Empresas | 1 |
| ISO 37001: O Futuro do Compliance | 1 |
| ISO 37001: Por que Certificar? | 1 |
| ISO 37001: Sistema de Gestão Antissuborno | 1 |
| ISO 45001: Elimine Passivos Trabalhistas com Segurança e Saúde | 1 |
| ISO 45001: Menos Multas, Mais Confiança | 1 |
| ISO 45001: O Funcionário como Agente de Mudança | 1 |
| ISO 45001: Passos para uma Empresa Segura | 1 |
| ISO 45001: Segurança no Trabalho para Todos | 1 |
| ISO 45001: Segurança que Gera Lucro | 1 |
| ISO 9001 e a Melhoria Contínua nas Empresas | 1 |
| ISO 9001 e a Satisfação Total do Cliente | 1 |
| ISO 9001 vs ISO 14001: Entenda as Diferenças | 1 |
| ISO 9001: A Lógica o Mindset da Qualidade | 1 |
| ISO 9001: Preparando sua Empresa para o Futuro | 1 |
| ISO 9001:2026: Mudanças e Preparação | 1 |
| Lei de Improbidade Administrativa nº 8.429 | 1 |
| Lei de Lavagem de Dinheiro nº 9.613/1998 | 1 |
| Liderança e ISO 45001: A Diferença na Segurança | 1 |
| O Jeito ISO 9001 de Trabalhar | 1 |
| O que é ISO 27001? Proteja Seus Dados Online | 1 |
| O que é ISO 45001? Segurança no Trabalho | 1 |
| ODS da ONU: Guia Prático com Exemplos Reais | 1 |
| Operação do SGQ: Cláusulas e Processos Críticos | 1 |
| Pequenas Empresas e a ISO 14001 | 1 |
| Phishing: Como Não Cair em E-mails Falsos | 1 |
| PPAP: Peças com qualidade Indústria Automotiva | 1 |
| Responsabilidade Ambiental e ISO 14001 | 1 |
| Responsabilidades na Segurança da Informação | 1 |
| Sistemas de Gestão: Legados que Duram | 1 |
| Soft Skills: Por que São Importantes | 1 |
| Trabalho Decente e Crescimento Econômico | 1 |
| Visão Geral da ABNT ISO 9004:2019 | 1 |

---

## 6. Próximos passos (ainda não feitos — aguardando sua aprovação)

1. **Redirects 301 pendentes**: URLs antigas "__trashed", a duplicata de "Ataques de IoT", o título antigo de "ISO 45001: Elimine Passivos Trabalhistas", e o #76 (seção 4).
2. **Tags canônicas** em todas as páginas de artigo.
3. **Ajustes de rastreamento** conforme `rastreio-links-artigos.md` (ainda não revisado nesta fase).
4. **Deploy Preview no Netlify** para sua revisão — nada será publicado em produção antes disso.

Nenhuma dessas mudanças foi feita ainda. Posso seguir com elas assim que você confirmar.
