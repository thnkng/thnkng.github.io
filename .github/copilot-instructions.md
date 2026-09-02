# Copilot / AI instructions — site Thinkng

> **Nome:** Thinkng (lê-se "thinking"). **Domínio:** https://www.thinkng.co (`thinkng.co`).
> Não usar mais `thnkng.in` nem "software house" — são de uma versão antiga do site.

## O que é este repositório

Site institucional **estático**, hospedado no **GitHub Pages** (`CNAME` = `www.thinkng.co`).
Sem framework, sem build step, sem Node em runtime. Deploy automático a cada push na `main`
via [.github/workflows/static.yml](workflows/static.yml) (publica o repositório inteiro).

## Estrutura

```
index.html                  Home (uma página, com âncoras)
404.html                    Página de erro (GitHub Pages serve automaticamente)
products/<slug>/index.html  8 páginas de produto (octus, pulse, synapsis, agents,
                            nexus, guard, code, space)
statics/
  styles.css                TODO o CSS (classes semânticas próprias, tokens em :root)
  app.js                    TODO o JS (menu mobile, scroll-spy, animações GSAP, canvas)
  vendor/                    Dependências self-hosted e versionadas:
    gsap-3.15.0.min.js, ScrollTrigger-3.15.0.min.js, lucide-1.39.0.min.js
    fonts/inter-latin-*.woff2   (Inter, subset latin, pesos 300–800)
  *.png                     Imagens (logo, og-image, linkedin-card)
favicon.svg                 Favicon (marca: rede de nós sobre fundo rosa da marca)
sitemap.xml, robots.txt, site.webmanifest
skills/                     Skill + spec de uma migração para Astro que NÃO foi feita
.design-system.json / .design-token.json   Tokens documentados (referência)
```

## Regras técnicas

- **Não** adicionar dependências via CDN. Toda lib JS/CSS/fonte é **self-hosted em
  `statics/vendor/`** e com **versão fixa** no nome do arquivo. Não usar `@latest`.
- **Não** usar Tailwind nem nenhum framework CSS — foi removido; o site usa só classes
  próprias definidas em [statics/styles.css](../statics/styles.css).
- Ícones: `<i data-lucide="nome"></i>` + `lucide.createIcons()` (já chamado em app.js).
- Idioma: **pt-BR**. Um único `<h1>` por página. Ícones decorativos com `aria-hidden="true"`.
- Skip-link (`.skip-link` → `#conteudo`) e `<main id="conteudo">` em toda página.
- A cópia institucional e de produto mora **no HTML** (não há camada de conteúdo). Toda
  página de produto duplica header/head/footer inline — mudança estrutural = editar os 9
  arquivos (ou os 8 de produto via script).

## Posicionamento e voz (importante)

O site é uma **boutique de engenharia de IA** que descobre, desenha e constrói sistemas de
IA sob medida. Diretrizes de cópia:

- **Não** usar "consultoria", "AI Native" nem "ativação". O modelo é "descobrimos,
  desenhamos e construímos".
- Voz enxuta, técnica, sem corporativês. Não reviver frases do site antigo
  ("Open source quando possível…", "não somos uma software house").
- Rodapé padrão (home + 8 produtos): *"Boutique de engenharia de IA — da descoberta ao deploy."*

### Área de produto — OCULTA temporariamente (desde 2026-09-02)

- Na home, as seções `#produtos` e `#casos` estão **comentadas** em `index.html`
  (`<!-- HIDDEN (produto oculto por enquanto) ... -->`); o menu não lista "Produtos" nem
  "Aplicações"; o hero não tem o botão "Ver os produtos".
- JSON-LD da home: os 8 offers `SoftwareApplication` foram removidos (sobraram 4 `Service`).
- As 8 páginas `products/*/index.html` seguem no ar, mas com
  `<meta name="robots" content="noindex, follow">`; as entradas de produto no `sitemap.xml`
  estão comentadas.
- **Para restaurar:** descomentar os blocos em `index.html` e `sitemap.xml`, voltar
  `robots` para `index, follow` nas 8 páginas, repor os 8 offers no JSON-LD, e voltar o
  `<title>` da home para incluir "e produtos próprios".

## Tokens de design (definidos em `:root` de styles.css)

`--bg #ffffff` · `--fg #111111` · `--muted #5f6368` · `--surface #f4f5f7` ·
`--line #dfe3e8` · `--accent #FB1A48` (rosa da marca) · `--blue #0b5fff`.
Fonte: **Inter** (self-hosted). Cada página de produto redefine `--product-color` etc.

## Acessibilidade e performance (metas)

- Navegação por teclado, foco visível, contraste AA, `prefers-reduced-motion` respeitado
  (já tratado em styles.css e app.js).
- Zero requests a terceiros. Scripts com `defer`. Imagens abaixo da dobra em lazy load.
