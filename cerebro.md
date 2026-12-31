# Cérebro do Projeto — Portfólio Oficial Mateus Procópio (`mateusprocopio.com.br`)

> 🚨 **REGRA DE OURO #1 — PRIORIDADE MÁXIMA:**
> **LEIA ESTE ARQUIVO (`cerebro.md`) OBRIGATORIAMENTE NO INÍCIO DE CADA SESSÃO ANTES DE QUALQUER OUTRA AÇÃO.**
> Ele contém todo o contexto consolidado, regras de posicionamento pessoal, preferências visuais intocáveis e arquitetura do projeto para que qualquer IA compreenda o estado atual sem retrabalho e sem quebrar o que já foi homologado.

> 🚨 **REGRA DE POSICIONAMENTO PROFISSIONAL (TERMINOLOGIA OBRIGATÓRIA):**
> 1. **NÃO USAR "Engenheiro" ou "Engenharia"**: Mateus Procópio Rodrigues da Silva cursa **Análise e Desenvolvimento de Sistemas (ADS)** e atua com **Desenvolvimento Full-Stack** e **Infraestrutura de TI & Redes**. Nunca utilize termos como *"Engenheiro Full-Stack"*, *"Engenharia de Software"* ou *"Engenharia de Redes"*.
> 2. **NÃO USAR "No-Code"**: Mateus desenvolve código real (React, TypeScript, Node.js, PostgreSQL/Supabase) e estuda/opera infraestrutura real (MikroTik, Linux, Proxmox, Zabbix). Nunca rotule seu trabalho como *"No-Code"*.
> 3. **TOM SOBRE INFRAESTRUTURA E REDES**: Na parte de Infraestrutura e Redes, **nunca** escrever como se o Mateus já soubesse 100% de tudo ou fosse um consultor sênior com domínio absoluto. Sempre posicionar de forma profissional e transparente: ele possui uma **base sólida e prática** (Linux, MikroTik, Proxmox, Zabbix), está em **constante evolução/estudo** e tem **total disposição para estudar demandas específicas e evoluir junto para fechar parcerias**.
> 4. **TERMOS CORRETOS**: Use sempre **Análise e Desenvolvimento de Sistemas**, **Desenvolvedor Full-Stack** e **Base Técnica / Conhecimento em Infraestrutura de TI & Redes**.

> 🚨 **CONSULTA DAS SKILLS E REGRAS INSTALADAS (`.agents/` e `AGENTS.md`):**
> Sempre que for editar ou criar interfaces neste projeto, siga as diretrizes das skills e regras instaladas no repositório:
> - [`mobile-first.md`](.agents/rules/mobile-first.md) / [`AGENTS.md`](./AGENTS.md): Mobile-First obrigatório, proibido tamanhos fixos rígidos em contêineres, prevenção de scroll horizontal, touch targets mínimos de 44x44px (`p-3`/`h-11`), safe areas e verificação para telas de 360px de largura.
> - [`frontend-design`](.agents/skills/frontend-design/SKILL.md) (Anthropic): estética limpa e autêntica, sem vícios de templates gerados por IA (evitar ícones de estrelinha `Sparkles`, palavras isoladas coloridas no meio de títulos ou frases clichês flutuando sobre fotos).
> - [`web-design-guidelines`](.agents/skills/web-design-guidelines/SKILL.md) (Vercel): nunca usar `transition-all` (especificar `transition-colors`, `transition-transform`, etc.), garantir `width`/`height` explícitos em `<img>` (zero CLS), acessibilidade completa via teclado (`tabIndex`, `onKeyDown`, `aria-label`), `tabular-nums` em contadores, `text-balance` em títulos e respeito a `prefers-reduced-motion`.
> - [`agent-browser`](.agents/skills/agent-browser/SKILL.md) (Vercel): automação e verificação visual em navegador real / headless.

---

## 1. Visão Geral do Projeto

- **Proprietário:** Mateus Procópio Rodrigues da Silva (Paraná, Brasil)
- **URL de Produção:** `https://www.mateusprocopio.com.br/` (também responde por `https://mateusprocopio.com.br/`)
- **Repositório GitHub:** `https://github.com/procopiooo/Portfolio.git` (branch `main` com deploy contínuo na Vercel)
- **Stack Principal:** React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + Motion (`motion/react`) + Lucide Icons + Supabase (BaaS / PostgreSQL / Storage)

---

## 2. Regras e Mecânicas Visuais Intocáveis (Preferências do Mateus)

Qualquer IA que dê manutenção neste projeto **DEVE preservar** os seguintes comportamentos já aprovados pelo Mateus:

1. **Foto de Perfil Limpa na Seção Sobre (`#sobre`):**
   - Na coluna direita (`lg:col-span-5`) da seção `#sobre`, deve ficar **exclusivamente o card retrato (`aspect-[4/5]`) com a foto do Mateus** carregada do Supabase (`content?.profile_image`).
   - **Proibido** colocar painéis interativos, textos ou caixas flutuantes em cima da foto.

2. **Layout de painel de controle (pedido do Mateus em dez/2026: "Refaz o layout inteiro"; peças em `src/components/dashboard.tsx`):**
   - **Barra de status fixa no topo (`StatusBar`):** à esquerda o selo `MP` e o nome `"Mateus Procópio"` com a animação 3D no hover (`rotateX(360deg)` em `300ms`); ao centro (só `lg+`) as abas das seções em formato de caminho (`/sobre`, `/trajetoria`...) com a aba da seção atual destacada; à direita o relógio de Goioerê e o botão pílula `"Meu WhatsApp"`.
   - **Dock no celular (`MobileDock`):** barra fixa embaixo, abaixo de `lg`, com ícone e nome de Início e das seções principais, destacando a seção atual. Por isso o conteúdo e o rodapé têm `pb-28` no celular e o botão "voltar ao topo" só aparece no computador.
   - **Início em tela cheia como painel (`HeroDashboard` em `App.tsx`):** janela de terminal com `~$ whoami`, `"Olá, eu sou Mateus Procópio"` (sem emoji), H1 em duas linhas (`desenvolvedor full-stack` preenchido em branco platina + `& sistemas web` vazado com stroke) que se digitam como num terminal, subtítulo curto e os botões `"Veja meus trabalhos"` e `./contato`; módulo de topologia com o monograma **MP** (`src/components/HeroMonogram.tsx`, só `lg+`); e quatro módulos de status (disponível, Goioerê PR, stack trocando sozinha, ping/uptime ao vivo).
   - **Passagem lateral da tela inicial para o Sobre (`src/components/handoff.tsx`, pedido do Mateus):** o início e o Sobre ficam lado a lado numa tela presa; ao rolar, a tela desliza para a direita (o início sai pela esquerda e o Sobre entra pela direita, com um trilho de progresso no topo) e então o Sobre rola até o fim. Da Sobre para a Trajetória a rolagem é vertical normal. O menu usa `handoffScrollTargets` para levar direto ao início e ao Sobre. Com `prefers-reduced-motion`, as seções ficam uma embaixo da outra.
   - **Seções em janelas de terminal (`Window`):** cada seção tem barra de título `mateus@portfolio:~/arquivo` e um status à direita, título com `>` e abre de cima para baixo ao entrar na tela. Em Projetos a janela é `flush` (só a barra emoldurada) para os cards empilhados continuarem grudando.
   - **Sem botão de Currículo:** o botão e o PDF do currículo foram removidos do site a pedido do Mateus (dez/2026). Não recolocar sem ele pedir.

3. **Identidade Visual Editorial (Sem Vícios de IA — `frontend-design` + `Logo.png`):**
   - Paleta da identidade visual (dez/2026, guia de marca do Mateus): Deep Obsidian (`#060B13`) no fundo, Dark Slate (`#1E293B`) nos cards, Pure White (`#FFFFFF`) no texto, Cyber Cyan (`#00F0FF`) como destaque principal, Electric Violet (`#6366F1`) como destaque secundário e Terminal Green (`#10B981`) só em código e prompts (`.text-code`).
   - **Zero clichês de template IA:** sem subtítulos ALL-CAPS com tracinho repetidos acima de cada seção, sem palavras isoladas coloridas no meio de parágrafos, sem caixinhas de ícone SaaS (`icon-in-a-box`), sem numeração falsa (`01–04`) na seção de Formação e sem botões falsos de janela macOS (`#ff5f56`, `#ffbd2e`, `#27c93f`) nos projetos.
   - **No Rodapé (`footer`):** monograma `<MP/>` em texto (`MonogramTag`) com "Mateus Procópio" e "Tecnologia que Conecta" ao lado. A imagem `Logo-sem-fundo.png` saiu do rodapé com a identidade nova.

4. **Projetos com Efeito de Empilhamento no Scroll (`Sticky Stacking Cards`):**
   - Em `src/components/ProjectCarousel.tsx`, os cards de projetos utilizam `position: sticky` com offset incremental (`calc(var(--stack-top) + index * var(--stack-step))`).
   - Conforme o usuário desce a página, um projeto empilha por cima do anterior deixando visível **apenas um pedacinho da parte de cima** (a aba de cabeçalho `CASE 01`, `CASE 02` de `h-14 sm:h-16`). Clicar nessa aba rola suavemente de volta para destacar aquele projeto.

5. **Carregamento Instantâneo (Sem Tela de Boot):**
   - O antigo componente `BootSequence` foi desativado/removido propositalmente porque causava lentidão e tela preta travada em navegadores mobile.
   - O site deve abrir **instantaneamente** (0ms de bloqueio artificial), e as fontes do Google no `index.html` devem permanecer não-bloqueantes (`media="print" onload="this.media='all'"`).

6. **Preview de Compartilhamento no WhatsApp / Redes Sociais (Open Graph):**
   - Quando o link `https://mateusprocopio.com.br` é compartilhado no WhatsApp, LinkedIn ou Telegram, ele exibe a logo oficial do Mateus e a descrição de suas áreas.
   - **Regras técnicas do WhatsApp que não podem ser alteradas no `index.html`:**
     - A tag `og:image` aponta para `https://www.mateusprocopio.com.br/og-image.jpg` (com `www` para evitar redirect HTTP `308` da Vercel, que o robô do WhatsApp bloqueia).
     - O arquivo `public/og-image.jpg` possui `600x600px` e `~26 KB` (bem abaixo do limite rígido de `300 KB` do WhatsApp).
     - Para Twitter/LinkedIn em formato paisagem, `twitter:image` aponta para `https://www.mateusprocopio.com.br/og-share.jpg` (`1200x630px`, `~28 KB`).

7. **Acesso e Estrutura da Página Administrativa (`AdminPanel`):**
   - Em vez de um pop-up/modal flutuante, o painel administrativo agora é uma **página dedicada completa** acessível diretamente pela rota `/admin` (suportada por SPA pushState e rewrites do `vercel.json`) e pelo ponto final secreto `.` no rodapé.
   - A página possui cabeçalho com botão de retorno ("← Voltar ao Portfólio"), tela de login centralizada e painel completo com abas para:
     * **Projetos:** criação, edição, galeria de imagens e exclusão;
     * **Sobre Mim & Hero:** foto de perfil, títulos e texto descritivo;
     * **Onde Trabalhei (Experiência):** gerenciamento completo da trajetória profissional (cargo, empresa, período, modalidade, resumo e tecnologias);
     * **Formação:** cursos e especializações;
     * **Contatos:** e-mail e LinkedIn.
   - Disponível em Desktop e Mobile com design Mobile-First e touch targets >= 44px.

8. **Seção de Trajetória & Experiência Profissional (`#experiencia`):**
   - Localizada logo após a apresentação pessoal (`#sobre`) e antes de Formação (`#formacao`).
   - Apresenta onde o Mateus trabalhou/atuou, empresas atendidas, cargo, período (com badge animado para posições atuais), localidade/modalidade e badges de tecnologias.
   - Totalmente dinâmica: sincronizada com a tabela `content` do Supabase com fallback gracioso para `DEFAULT_EXPERIENCE`.

9. **Sistema de Animações (Redesign 2026 — `src/components/motion.tsx`):**
   - Primitivas reutilizáveis sobre `motion/react`: `Reveal` (surge ao entrar na tela), `SplitHeading` (títulos revelados palavra por palavra), `DrawLine` (linhas que se desenham), `Magnetic` (botões que acompanham o cursor), `Tilt` (inclinação 3D sutil no preview dos projetos), `ScrollProgress` (barra de leitura no topo), `CursorSpotlight` (luz verde-petróleo que segue o mouse) e `Marquee` (faixa de tecnologias).
   - Hero: entrada em sequência (tag → H1 subindo de dentro da máscara → subtítulo → CTA), brilho percorrendo a linha vazada, halo "respirando", parallax da foto e do conteúdo no scroll.
   - `NetworkBackground` roda em todas as telas (protagonista no celular, discreta no desktop), pausa fora da tela/aba oculta e vira quadro estático com `prefers-reduced-motion`.
   - Experiência vira linha do tempo com trilho preenchido conforme a rolagem; Formação ganha barra verde-petróleo no hover; Contato usa vidro (`.glass`) com borda luminosa girando (`.glow-border`).
   - **Acessibilidade obrigatória:** `MotionConfig reducedMotion="user"` na raiz + regras CSS em `@media (prefers-reduced-motion: reduce)`. Efeitos de cursor (magnético, tilt, spotlight) só ligam com `(hover: hover) and (pointer: fine)`.

10. **Seção de Clientes — "Quem confia no meu trabalho" (`#clientes`):**
   - Fica logo abaixo de Projetos e antes de Contato. Aparece sempre: o último ponto do caminho é um convite "Sua empresa aqui" que leva ao Contato, então sem clientes cadastrados a seção mostra só esse convite.
   - Dados na tabela `clients` do Supabase (`id`, `name`, `logo`, `created_at`), criada por `supabase/migrations/20261223_clients.sql` (leitura pública; escrita só para o e-mail do administrador). Logos no bucket `portfolio`, pasta `clients/`.
   - No site, os clientes formam um caminho em "S" que desce pela página (`src/components/ClientsPath.tsx`), alternando esquerda e direita na ordem de cadastro: cada cliente novo vira o próximo ponto no fim do caminho. A linha se desenha para baixo com a rolagem, com um ponto de luz na ponta, e cada empresa aparece quando a linha chega nela. O nome fica ao lado do logo, virado para dentro do S (à direita no ponto da esquerda, à esquerda no ponto da direita).
   - No `/admin`, a aba **Clientes** (`src/components/ClientsAdmin.tsx`) cadastra, edita e remove nome e logo.

11. **Visual "painel de rede" (pedido do Mateus em dez/2026, `src/components/futuristic.tsx`):**
   - Malha de rede viva no fundo do site inteiro (`NetworkBackground` fixo, mais leve, que para enquanto o Hero está na tela) e reage ao mouse e ao toque.
   - Cards de vidro (`.glass` + `.glass-hover`) com borda que acende em ciano no hover, em Sobre, Trajetória, Formação, Projetos, Clientes e Contato, com cantos de mira (`HudCorners`).
   - H1 do Hero digitado como terminal (`TerminalHeading`), tag com prompt `~$`, números em fonte mono.
   - Linhas de varredura sutis (`.scanlines`), faixa de luz descendo só no desktop (`.scan-band`), glitch rápido quando cada título de seção entra na tela (`GlitchOnView`).
   - Rastro de luz do cursor só com mouse (`CursorTrail`).
   - Rodapé com status de rede (`NetworkStatus`): online/offline, uptime da visita e ping real até o site a cada 5 s.
   - **Desempenho:** cards `.glass-hover` não usam `backdrop-filter` (refazer o desfoque sobre a malha animada a cada quadro deixava o site lento); a malha desenha os enlaces em poucos strokes agrupados, roda a ~30 fps no celular e ~45 no desktop, com DPR até 1.5; o rastro do cursor não usa `shadowBlur`; a granulação não usa `mix-blend-mode`.
   - **Celular (sem hover):** o card no meio da tela acende sozinho (`ActiveCardsOnScroll`), uma luz percorre a borda de cima de cada card, a malha de fundo é mais visível e rápida e a faixa de varredura também roda.
   - Tudo desliga ou fica estático com `prefers-reduced-motion`.

---

## 3. Arquitetura de Arquivos

| Arquivo / Pasta | Função no Projeto |
| :--- | :--- |
| `index.html` | HTML raiz com SEO técnico, Schema.org (`Person`, `ProfilePage`, `WebSite`, `ProfessionalService`), Open Graph (`og-image.jpg`), Twitter Cards e Google Fonts não-bloqueantes. |
| `src/types/portfolio.ts` | Definições de tipagem TypeScript (`EducationItem`, `ExperienceItem`, `Project`, `PortfolioContent`) e constantes padrão (`DEFAULT_EDUCATION`, `DEFAULT_EXPERIENCE`). |
| `src/App.tsx` | Componente principal contendo Navbar responsiva, Hero, Sobre Mim, Trajetória & Onde Atuei (`#experiencia`), Formação & Especializações, Projetos, Contato, Footer e roteamento SPA para `/admin`. |
| `src/components/ProjectCarousel.tsx` | Cards de projetos empilhados (*sticky stack*) sincronizados com a tabela `projects` do Supabase (com fallback para `DEFAULT_PROJECTS`) e modal de galeria em tela cheia. |
| `src/components/NetworkBackground.tsx` | Canvas animado de nós, enlaces e pacotes de dados em Verde-Petróleo e Prata (todas as telas, pausa fora da viewport, estático com reduced-motion). |
| `src/components/motion.tsx` | Primitivas de animação do redesign (Reveal, SplitHeading, DrawLine, Magnetic, Tilt, ScrollProgress, CursorSpotlight, Marquee). |
| `src/components/AdminPanel.tsx` | Página dedicada de administração autenticada via Supabase para gerenciar projetos, textos, foto de perfil, formação e a seção "Onde Trabalhei". |
| `src/index.css` | Configuração do Tailwind CSS v4 (`@theme`), fontes (`Inter`, `Fira Code`, `Space Grotesk`), `.technical-grid` e regras de acessibilidade (`:focus-visible`, `scroll-margin-top`). |
| `public/llms.txt` | Manifesto sintético estruturado em Markdown para leitura rápida por IAs e mecanismos de busca generativos (GEO / AI SEO). |
| `public/llms-full.txt` | Documentação técnica aprofundada para mecanismos de busca por IA (padrão Answer.ai / Perplexity / ChatGPT Search), detalhando estudos de caso, arquitetura e serviços. |
| `public/profile.webp` | Versão WebP ultraleve (~53 KB) da foto oficial de perfil para carregamento instantâneo (LCP otimizado), com fallback para `profile.png`. |
| `public/sitemap.xml` & `public/robots.txt` | Arquivos de indexação para o Google Search Console (`googlef2cbb93f9c0fee3e.html`) e robôs de IA (ChatGPT, Claude, Perplexity, Googlebot). |
| `README.md` | Documentação pública do repositório no GitHub (não incluir instruções de como rodar localmente por preferência do Mateus). |

---

## 4. Paleta de Cores e Tipografia (Identidade visual de dez/2026)

- **Fundo (Deep Obsidian):** `#060B13`, com grade de pontos sutil (`.technical-grid`).
- **Cards (Dark Slate):** `#1E293B` translúcido nos cards `.glass-hover`, com bordas `border-white/10` que acendem em ciano.
- **Destaque principal (Cyber Cyan):** `#00F0FF`, com `#5CF6FF` (claro) e `#0891B2` (profundo).
- **Destaque secundário (Electric Violet):** `#6366F1`, nos degradês (ciano → violeta), no glitch e no sinal `/>` do monograma.
- **Código (Terminal Green):** `#10B981`, em prompts (`$`, `~$`, `mateus@portfolio`) e nos indicadores de status das janelas.
- **Texto (Pure White):** `#FFFFFF`.
- **Monograma:** `<MP/>` no formato de tag — sinais em ciano/violeta e as iniciais em branco (`MonogramTag` no topo e no rodapé, `HeroMonogram` no início). Nunca usar nome ou iniciais de outra pessoa.
- **Fontes:**
  - `--font-display`: `"Space Grotesk"` (títulos e cabeçalhos)
  - `--font-sans`: `"Inter"` (textos corridos e interface)
  - `--font-mono`: `"Fira Code"` (código, tags técnicas, caminhos das janelas e metadados)

---

## 5. Fluxo de Validação e Deploy

Sempre antes de subir qualquer alteração para produção:
1. Rodar `npm run lint` (`tsc --noEmit`) para garantir zero erros de TypeScript.
2. Rodar `npm run build` (`vite build`) para validar o bundle de produção.
3. Fazer commit e `git push origin main` — a Vercel publica automaticamente em `https://www.mateusprocopio.com.br`.

