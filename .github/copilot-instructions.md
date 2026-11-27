# Copilot / AI instructions — site Thinkng

> **Nome:** Thinkng (lê-se "think-eng": Think, de pensar o problema; ng, de engineering).
> **Domínio:** https://www.thinkng.co (`thinkng.co`).
> Não usar mais `thnkng.in`, "software house" nem "boutique de engenharia de IA": são de versões antigas do site.

## O que é este repositório

Site institucional **estático**, hospedado no **GitHub Pages** (`CNAME` = `www.thinkng.co`).
Sem framework, sem build step, sem back-end. Deploy automático a cada push na `main`
via [.github/workflows/static.yml](workflows/static.yml) (publica o repositório inteiro).

## Estrutura

```
index.html                  Home (uma página, com âncoras)
404.html                    Página de erro (GitHub Pages serve automaticamente)
obrigado/index.html         Página de obrigado (noindex), usada pelos formulários sem JavaScript
assets/materiais/           PDFs dos materiais liberados em troca de e-mail
statics/
  config.js                 ÚNICO lugar com IDs e URLs externos (Formspree, agenda, analytics, PDFs)
  autoavaliacao-dados.js    Perguntas, pesos, dimensões e níveis da autoavaliação
  styles.css                TODO o CSS (classes semânticas próprias, tokens em :root)
  app.js                    TODO o JS (menu, scroll-spy, formulários, autoavaliação, GSAP, canvas)
  vendor/                   Dependências self-hosted e versionadas:
    gsap-3.15.0.min.js, ScrollTrigger-3.15.0.min.js, lucide-1.39.0.min.js
    fonts/inter-latin-*.woff2   (Inter, subset latin, pesos 300–800)
  thinkng-logo-on-dark.svg, thinkng-symbol-on-dark.svg   Logo oficial (design system)
  *.png                     Imagens (og-image, linkedin-card)
sitemap.xml, robots.txt, site.webmanifest
skills/                     Skill + spec de uma migração para Astro que NÃO foi feita
.design-system.json / .design-token.json   Tokens antigos (tema claro), só referência histórica
```

## Regras técnicas

- O site é **estático**. Nada pode depender de servidor próprio, banco de dados ou chave secreta.
- Formulários: serviço de formulário estático (Formspree) com endpoint em `statics/config.js`,
  honeypot `_gotcha` e envio via `fetch`. Agenda: só **link** (Calendly), sem script de terceiro.
- **Não** adicionar dependências via CDN. Toda lib JS/CSS/fonte é **self-hosted em
  `statics/vendor/`** e com **versão fixa** no nome do arquivo. Não usar `@latest`.
- **Não** usar Tailwind nem nenhum framework CSS; o site usa só classes próprias em
  [statics/styles.css](../statics/styles.css).
- Ícones: `<i data-lucide="nome" aria-hidden="true"></i>` + `lucide.createIcons()` (já chamado em app.js).
- Idioma: **pt-BR**. Um único `<h1>` por página.
- Skip-link (`.skip-link` → `#conteudo`) e `<main id="conteudo">` em toda página.
- `localStorage` sempre dentro de `try/catch`.
- **Cache:** a Cloudflare guarda CSS/JS por 4 horas. Os links para `statics/*.css|js` levam
  `?v=AAAAMMDD` (em `index.html`, `404.html` e `obrigado/index.html`). Ao mudar CSS, JS ou o
  `config.js`, troque esse número nos três arquivos, senão visitantes continuam com a versão antiga.

## Posicionamento e voz (importante)

A Thinkng é uma **consultoria especializada em IA**: avalia a maturidade da empresa em dados e IA
e conduz a transição para AI-first. A consultoria é a entrega principal; a construção acontece
com **parceiros de execução**, com a Thinkng liderando a arquitetura.

- Tagline (primeira aparição do nome): **"Consultoria especializada em IA"**.
- Grafia: **Thinkng**. Nunca "ThinkNG", "Think NG", "Thinking" ou "Think-ng".
- Use os termos de mercado (ex.: AI Maturity Model do Gartner, níveis Awareness, Active,
  Operational, Systemic, Transformational; AI Maturity Assessment; Agentic SDLC).
  Não invente nomes de frameworks ou papéis.
- **Não** inventar números, clientes, depoimentos, logos ou certificações. Onde faltar
  informação, deixar `<!-- TODO: ... -->`.
- Experiência do time aparece como experiência do time, nunca como cliente da Thinkng.
  Nomes de parceiros só com autorização.
- Voz: frases curtas e diretas, primeira pessoa do plural, sem jargão vazio.
- Rodapé padrão: *"Thinkng · Consultoria especializada em IA"*.

## Design system

Tema **escuro por padrão**: 60 carbon · 30 areia · 10 magenta (`#FB1A48`, sem variações).
Tokens principais (camada "Tema Thinkng" em `styles.css`): `--bg #26282b` · `--surface #2f3236` ·
`--surface-raised #383b40` · `--fg #f5f0e8` · `--fg-muted #b8b1a6` · `--light-section #f5f0e8` ·
`--ink #26282b` · `--accent #fb1a48`. No máximo 1–2 seções claras (`.light-section`) por página.
Magenta nunca em texto pequeno nem como fundo de seção. Fonte: **Inter** (self-hosted).

## Acessibilidade e performance (metas)

- Navegação por teclado, foco visível, contraste AA, `prefers-reduced-motion` respeitado.
- Nenhum script de terceiros carregado na página. Os únicos pedidos externos são o envio
  de formulário (só quando a pessoa envia) e o analytics, se for configurado em `config.js`.
- Scripts com `defer`. Imagens abaixo da dobra em lazy load.
