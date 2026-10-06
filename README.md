<div align="center">
  <img src="public/Procopiologo.png" alt="Mateus Procópio Portfolio Banner" width="100%" style="max-width: 900px; border-radius: 12px;" />

  <br /><br />

  <h1>Mateus Procópio — Portfólio Profissional</h1>

  <p>
    <strong>Desenvolvedor Full-Stack & Especialista em Infraestrutura de TI</strong><br />
    Unindo alta performance de software, design moderno e engenharia de redes resiliente.
  </p>

  <p>
    <a href="https://mateusprocopio.com.br"><img src="https://img.shields.io/badge/Site_Oficial-mateusprocopio.com.br-06b6d4?style=for-the-badge&logo=google-chrome&logoColor=white" alt="Website Oficial" /></a>
    <a href="https://github.com/procopiooo/Portfolio/stargazers"><img src="https://img.shields.io/github/stars/procopiooo/Portfolio?color=06b6d4&style=for-the-badge" alt="Stars" /></a>
    <a href="https://github.com/procopiooo/Portfolio/network/members"><img src="https://img.shields.io/github/forks/procopiooo/Portfolio?color=3b82f6&style=for-the-badge" alt="Forks" /></a>
    <a href="https://github.com/procopiooo/Portfolio/blob/main/package.json"><img src="https://img.shields.io/badge/React-19.0-61dafb?style=for-the-badge&logo=react&logoColor=black" alt="React 19" /></a>
    <a href="https://github.com/procopiooo/Portfolio/blob/main/package.json"><img src="https://img.shields.io/badge/TypeScript-5.8-3178c6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" /></a>
    <a href="https://vitejs.dev/"><img src="https://img.shields.io/badge/Vite-6.2-646cff?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" /></a>
    <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-4.0-38bdf8?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" /></a>
    <a href="https://supabase.com/"><img src="https://img.shields.io/badge/Supabase-BaaS-3ecf8e?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" /></a>
  </p>
</div>

---

## 🚀 Sobre o Projeto

> 🌐 **Acesse a aplicação em produção:** [https://mateusprocopio.com.br](https://mateusprocopio.com.br)

Este repositório contém o código-fonte do portfólio oficial de **Mateus Procópio**. Desenvolvido com uma estética *cyberpunk/dark modern*, o projeto reflete uma atuação híbrida rara: desenvolvimento de aplicações web completas e domínio aprofundado de infraestrutura, roteamento e servidores físicos.

O portfólio inclui animações interativas em tempo real, integração com **Supabase** para gerenciamento dinâmico de projetos e mensagens, além de um painel administrativo protegido para manutenção simplificada sem necessidade de novos deploys a cada atualização.

---

## ✨ Destaques e Funcionalidades

- **🖥️ Boot Sequence Interativa**: Tela inicial simulando um boot terminal/cyberpunk com checagem de módulos e barra de carregamento fluida.
- **🌐 Network Mesh em Tempo Real**: Canvas interativo no Hero renderizando nós de rede e conexões físicas que reagem ao cursor do mouse.
- **🃏 Cards de Projetos com Sticky Stacking**: Efeito dinâmico onde os cards se empilham em camadas conforme a rolagem da página.
- **📑 Abas de Competências Especializadas**: Divisão clara entre habilidades de **Desenvolvimento Full-Stack** e **Infraestrutura de TI**.
- **🧭 Menu Retrátil Inteligente**: Navegação superior que desliza para a esquerda ao rolar a página, liberando espaço visual e fornecendo um botão flutuante rápido para reabertura.
- **🔐 Painel Administrativo Integrado**: Área protegida para criar, editar ou desativar projetos cadastrados via banco de dados Supabase.
- **📬 Contato Rápido & Acessível**: Botão de cópia rápida de e-mail com feedback visual e link direto para conversa no WhatsApp com mensagem personalizada.
- **📄 Download de Currículo Integrado**: Acesso e download direto ao CV profissional em PDF atualizado.
- **⚡ Performance & SEO Otimizados**: Chunk splitting configurado no Vite, preconnect de fontes, meta tags Open Graph/Twitter Cards e sitemap automático.
- **☁️ Pronto para Vercel**: Arquivo `vercel.json` pré-configurado com regras de roteamento SPA e cabeçalhos de cache de alto desempenho.

---

## 🛠️ Tecnologias Utilizadas

### Frontend & UI
- **[React 19](https://react.dev/)**: Biblioteca base com componentes funcionais e hooks modernos.
- **[TypeScript](https://www.typescriptlang.org/)**: Tipagem estática rigorosa para estabilidade e manutenibilidade.
- **[Vite](https://vitejs.dev/)**: Bundler ultrarrápido com Hot Module Replacement (HMR).
- **[Tailwind CSS v4](https://tailwindcss.com/)**: Estilização utilitária moderna e responsiva.
- **[Motion (Framer Motion)](https://motion.dev/)**: Animações de entrada, transições de estado e layout suave.
- **[Lucide Icons](https://lucide.dev/)**: Pacote de ícones minimalistas e consistentes.

### Backend & Serviços
- **[Supabase](https://supabase.com/)**: Autenticação segura, banco de dados PostgreSQL e API Realtime para sincronização de projetos.

### Infraestrutura & Redes (Domínio de Especialidade)
- **MikroTik RouterOS** (Roteamento BGP, OSPF, VLANs, QoS, VPN WireGuard/IPsec).
- **Linux Server / Ubuntu / Debian** (Configuração, segurança, scripts Bash, SSH hardening).
- **Proxmox VE & Docker** (Virtualização corporativa, containers e orquestração).
- **Monitoramento & Observabilidade** (Zabbix, Grafana, SNMP).

---

## 📂 Estrutura de Pastas

```text
procopio-_-dev/
├── public/                 # Imagens, logos, ícones e assets estáticos
│   ├── Procopiologo.png    # Banner principal Open Graph / README
│   ├── favicon-192.png     # Favicon em alta resolução
│   ├── robots.txt          # Regras para robôs de indexação
│   └── sitemap.xml         # Mapa do site para SEO
├── src/
│   ├── components/         # Componentes modulares
│   │   ├── AdminPanel.tsx        # Painel administrativo de controle
│   │   ├── BootSequence.tsx      # Animação inicial de boot terminal
│   │   ├── NetworkBackground.tsx # Canvas com nós de rede e partículas
│   │   ├── ProjectCarousel.tsx   # Visualização e carrossel de projetos
│   │   └── SitemapGenerator.tsx  # Utilitário de sitemap
│   ├── lib/
│   │   └── supabase.ts     # Inicialização e cliente do Supabase
│   ├── utils/              # Funções utilitárias auxiliares
│   ├── App.tsx             # Componente raiz do portfólio
│   ├── index.css           # Estilos globais e diretivas Tailwind
│   └── main.tsx            # Ponto de entrada React
├── .env.example            # Exemplo de variáveis de ambiente
├── package.json            # Dependências e scripts do projeto
├── tsconfig.json           # Configuração do TypeScript
└── vite.config.ts          # Configurações do Vite e chunks de build
```

---

## 💻 Como Rodar o Projeto Localmente

### Pré-requisitos
- [Node.js](https://nodejs.org/) versão 18 ou superior instalada.
- Gerenciador de pacotes `npm` ou `bun`.

### Passo a Passo

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/procopiooo/Portfolio.git
   cd Portfolio
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```

3. **Configure as variáveis de ambiente:**
   Crie um arquivo `.env` na raiz do projeto baseado no `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Preencha as chaves do seu projeto Supabase:
   ```env
   VITE_SUPABASE_URL=https://seu-projeto.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sua-chave-publica-anon
   ```
   > *Nota: Caso não configure o Supabase imediatamente, a aplicação carrega automaticamente dados estáticos de fallback para navegação sem falhas.*

4. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```
   Acesse a aplicação no navegador em: `http://localhost:3000`

---

## 📜 Scripts Disponíveis

| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Inicia o servidor de desenvolvimento na porta 3000 com suporte à rede local (`--host=0.0.0.0`). |
| `npm run build` | Compila e otimiza o código para produção gerando os arquivos na pasta `dist/`. |
| `npm run preview` | Executa localmente o build de produção para testes prévios de deploy. |
| `npm run lint` | Executa o validador do TypeScript (`tsc --noEmit`) para checagem estática de tipos. |

---

## 📬 Contato
 
 - **Website Oficial:** [https://mateusprocopio.com.br](https://mateusprocopio.com.br)
 - **Desenvolvedor:** Mateus Procópio Rodrigues da Silva
 - **GitHub:** [@procopiooo](https://github.com/procopiooo)
 - **LinkedIn:** [linkedin.com/in/mateus-procopio](https://linkedin.com/in/mateus-procopio)
 - **E-mail:** [mateus22rodrigues@gmail.com](mailto:mateus22rodrigues@gmail.com)

---

<div align="center">
  <sub>Desenvolvido com dedicação por <strong>Mateus Procópio</strong> © 2026. Todos os direitos reservados.</sub>
</div>
