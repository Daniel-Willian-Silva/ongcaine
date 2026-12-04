# Plataforma Institucional da ONG CAINE

> **Centro de Apoio e Integração de Portadores de Necessidades Especiais**  
> Candeias, Jaboatão dos Guararapes — Pernambuco, Brasil · Fundada em 7 de junho de 2000

Aplicação web institucional completa, acessível e multi-idioma desenvolvida para a **ONG CAINE**, organização sem fins lucrativos dedicada ao acolhimento, inclusão e desenvolvimento de pessoas com deficiência, crianças e adultos com Transtorno do Espectro Autista (TEA) e suas famílias.

- **Referência pública:** <https://ongcaine.vercel.app/>
- **Canais oficiais verificados:**
  - **WhatsApp:** <https://wa.me/5581983223220>
  - **Instagram:** <https://www.instagram.com/ongcaine/>
  - **Facebook:** <https://www.facebook.com/ongcaineoficial>
  - **Linktree:** <https://linktr.ee/ONGCAINE>

---

## Sobre a Organização

A **ONG CAINE** nasceu em **7 de junho de 2000** a partir da iniciativa de **Onilda Pinheiro**, que após enfrentar barreiras no cuidado e reabilitação de seu marido depois de um AVC passou a lutar pelos direitos e pela qualidade de vida das pessoas com deficiência.

Desde então, a instituição atua de forma multidisciplinar nas áreas de **saúde, assistência social e educação**, atendendo crianças, jovens, adultos e idosos com acolhimento estendido às famílias cuidadoras.

### Áreas de Atendimento Multidisciplinar
- Psicologia
- Fonoaudiologia
- Fisioterapia
- Terapia Ocupacional
- Psicopedagogia
- Nutrição
- Psiquiatria

### Projetos e Iniciativas Comunitárias
- **Futsal Inclusivo**
- **Futsal Down**
- **Esporte para Pessoas Neurodivergentes**
- **Bodyboarding Inclusivo**
- **Caminhada do Autismo**
- **ExpoTEA**

---

## Sobre o Projeto e Arquitetura

A plataforma une uma interface acolhedora, responsiva e acessível com persistência real em banco de dados e proteção de rotas administrativas.

### Stack Tecnológica
- **Front-end:** React 19, TypeScript, Vite 8 e Tailwind CSS v4 com identidade visual inspirada no **quebra-cabeça do autismo** (azul `#2563EB`, amarelo solar `#F59E0B`, vermelho coral `#E11D48` e verde-água `#0D9488`), modo claro/escuro e escalas de fonte (`85%` a `130%`).
- **Animações e Interface:** GSAP + ScrollTrigger (`gsap.context()` e `gsap.matchMedia()` com respeito a `prefers-reduced-motion`) e adesão às diretrizes do *Web Interface Guidelines* (navegação por links nativos, sincronização de filtros na URL e confirmação em duas etapas para exclusões).
- **Back-end (API `/api/v1/*`):** Node.js + Express (`server.ts`) servindo a aplicação e rotas seguras para geração Pix, validação LGPD, verificação HMAC de webhooks e autenticação administrativa.
- **Banco de Dados e Autenticação:** Firebase Cloud Firestore (`firestore.rules` + `firebase-blueprint.json`, com *long polling* configurado para estabilidade de rede) e Firebase Authentication (Login Google com verificação de token no servidor).
- **Pagamentos:** Exclusivamente via **Pix (BRL)** com suporte a **Stripe Pix** e geração de **EMV BR Code (CRC-16/CCITT-FALSE)** com QR Code SVG local.
- **Testes:** Vitest, Testing Library e ESLint Security Rules (`@firebase/eslint-plugin-security-rules`).

### Estrutura Principal
- `server.ts` — Servidor Express, middlewares de segurança OWASP, rate limiting, CORS e rotas `/api/v1/*`.
- `src/server/` — Motor Pix EMV/Stripe (`pix.ts`), utilitários de segurança (`security.ts`) e validação de tokens Firebase (`firebaseAuth.ts`).
- `src/shared/validation.ts` — Validação compartilhada (CPF MOD-11, telefone, e-mail, sanitização e máscaras LGPD).
- `src/components/PuzzleArtwork.tsx` e `src/hooks/useEditorialMotion.ts` — Sistema de peças de quebra-cabeça animadas, faixa interativa das áreas terapêuticas e barra contínua de progresso via GSAP.
- `src/components/Header.tsx`, `Footer.tsx`, `PixDonationCard.tsx` e `InclusionArt.tsx` — Cabeçalho, barra de acessibilidade (`A-`, `A`, `A+`, tema, idioma), rodapé e módulo Pix.
- `src/services/` — Conexão Firebase (`firebase.ts`), operações Firestore (`firestoreData.ts`) e cliente REST (`api.ts`).
- `src/context/PreferencesContext.tsx` — Preferências persistidas de idioma (`pt-BR`, `en`, `es`), tema claro/escuro e escala de fonte.
- `src/pages/` — Páginas *Início*, *Sobre nós*, *Projetos* (com filtro sincronizado `?categoria=`), *Transparência*, *Como ajudar*, *Contato* e *Painel da Equipe* (`#/equipe`).
- `firestore.rules` e `firebase-blueprint.json` — Esquema de dados e regras de segurança Zero-Trust do Firestore.


---

## Requisitos Funcionais e Não Funcionais

### Requisitos Funcionais
- **RF-01 — Portal Institucional Multi-idioma:** Apresentação completa da história, especialidades, projetos e canais oficiais em Português (`pt-BR`), Inglês (`en`) e Espanhol (`es`), com troca instantânea sem recarregar a página.
- **RF-02 — Sistema de Doações via Pix:** Seleção de valores (`R$ 20`, `R$ 50`, `R$ 100` ou outro valor), máscara e validação MOD-11 de CPF, geração de QR Code e Pix Copia e Cola com idempotência.
- **RF-03 — Transparência Financeira:** Exibição direta do total arrecadado, quantidade e histórico de doações exclusivamente **confirmadas**, sem exposição de dados pessoais de doadores.
- **RF-04 — Formulário de Contato LGPD:** Envio categorizado (*Doação de alimentos*, *Voluntariado*, *Dúvidas*) com consentimento explícito obrigatório.
- **RF-05 — Painel Administrativo (`#/equipe`):** Acesso autenticado para gestão de mensagens recebidas, confirmação manual de Pix estáticos, CRUD de projetos e publicações institucionais e edição de nota de destinação de recursos.

### Requisitos Não Funcionais
- **RNF-01 — Acessibilidade Digital (WCAG AA):** Contraste adequado em modo claro e escuro, navegação completa por teclado, skip link, anúncios `aria-live`, respeito a `prefers-reduced-motion` e escalas de fonte (`85%`, `100%`, `115%`, `130%`).
- **RNF-02 — Segurança e LGPD:** Coleta mínima de dados, mascaramento e hash HMAC-SHA256 de CPF, redação de PII em logs, headers OWASP, rate limit, CORS restrito, limite de payload (64 KiB) e verificação HMAC em webhooks Stripe.
- **RNF-03 — Sem Simulação de Pagamentos:** Doações só passam ao estado confirmado mediante webhook validado ou confirmação administrativa autorizada.
- **RNF-04 — Responsividade Mobile-First:** Layout adaptado para resoluções a partir de `320px` até telas desktop amplas.

---

## Configuração e Execução Local

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Configure as variáveis de ambiente no servidor (consulte `.env.example` para referência das chaves `PIX_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `PII_HASH_SALT` e `ADMIN_EMAILS`).
3. Inicie o servidor de desenvolvimento na porta `3000`:
   ```bash
   npm run dev
   ```
4. Execute os testes e verificações:
   ```bash
   npm test
   npm run lint
   npm run lint:rules
   npm run build
   ```

---

## Agradecimentos

Este projeto existe em homenagem e apoio à causa social construída diariamente pela **ONG CAINE**:

- **À fundadora Onilda Pinheiro**, cuja força, sensibilidade e perseverança desde junho de 2000 transformaram uma vivência familiar em um espaço permanente de dignidade e acolhimento.
- **Às famílias, mães, pais e cuidadores**, que caminham lado a lado com suas crianças e jovens neurodivergentes, ensinando todos os dias sobre amor, paciência e direitos humanos.
- **À equipe multidisciplinar, aos educadores, treinadores e voluntários**, que dedicam tempo, conhecimento e afeto nas sessões terapêuticas, no futsal inclusivo, no bodyboarding e nos encontros comunitários.
- **Aos doadores, parceiros e à comunidade de Candeias e Jaboatão dos Guararapes**, que mantêm vivos os atendimentos gratuitos e os eventos como a Caminhada do Autismo e a ExpoTEA.
- **Aos professores, mentores e estudantes** que contribuíram na concepção técnica e acadêmica para ampliar o alcance digital e a transparência da instituição.
