# Bybella Design — Isabella Costa · Designer de Sobrancelhas

Landing page estática (HTML + CSS + JavaScript puro, com GSAP para as animações), pronta para abrir no VS Code.
Tem **modo claro e modo noturno**, galeria por categorias com lightbox, animações ao rolar e layout responsivo
(desktop, notebook, tablet e celulares).

## Como abrir

1. Abra a pasta `bybella-design` no VS Code.
2. Instale a extensão **Live Server** e clique em *Go Live* (ou, no terminal: `python3 -m http.server 8000` e acesse `http://localhost:8000`).
3. Também funciona abrindo o `index.html` direto no navegador (o mapa e o WhatsApp precisam de internet).

## Estrutura

```
bybella-design/
├── index.html              ← conteúdo (textos, seções, links)
├── css/styles.css          ← todo o visual (tokens de cor no topo)
├── js/
│   ├── main.js             ← tema, menu, galeria, lightbox, carrossel, animações
│   └── vendor/             ← GSAP 3 + ScrollTrigger (locais, sem CDN)
├── assets/
│   ├── images/             ← fotos originais (mesmos nomes) + imagens da Hero
│   ├── logo/               ← logo original + versões transparente/clara derivadas dela
│   ├── icons/              ← favicon e apple-touch-icon
│   ├── fonts/              ← Gilda Display, Cormorant Garamond, Jost, Parisienne (OFL)
│   └── referencias/        ← imagem de inspiração da Hero (apenas referência)
└── README.md
```

## Onde editar

| O que | Onde |
|---|---|
| Textos, preços, endereço, horário | `index.html` (seções comentadas) |
| Número do WhatsApp | `data-whatsapp` na tag `<body>` do `index.html` (formato `55DDDNÚMERO`) |
| Mensagem de cada botão de WhatsApp | atributo `data-msg` no link; na galeria, `data-msg` de cada aba |
| Cores (claro e escuro) | `css/styles.css`, seções **01** (claro) e **01b** (escuro) — variáveis `--j0…--j6`, `--bg-*`, `--text*` |
| Trocar/adicionar foto da galeria | pasta `assets/images` + `<button class="shot">` no `index.html` (informe `width`/`height` reais da imagem: o JS usa a proporção para montar as fileiras sem cortar a foto) |
| Fotos da Hero | `assets/images/HERO-INSTRUMENTOS-DESKTOP.jpg` (paisagem) e `HERO-INSTRUMENTOS-MOBILE.jpg` (retrato) |
| Depoimentos | `index.html`, seção `#depoimentos` (e apague a linha `.depo__note`) |
| Mapa | `<iframe>` da seção `#onde-estamos` (hoje busca pelo endereço) |
| Imagem de compartilhamento | `og:image` no `<head>` (use URL absoluta ao publicar) |

## Modo noturno

- Botão sol/lua no cabeçalho (desktop e celular) e dentro do menu mobile; é um `button role="switch"` com `aria-checked` e nome acessível.
- A escolha fica salva em `localStorage` (`bybella-theme`). Na primeira visita vale o tema **claro**.
- A paleta escura (café, chocolate, cacau, bege fechado e dourado suave) é definida em `:root[data-theme="dark"]`.
- A transição usa a View Transitions API (com alternativa suave nos navegadores sem suporte).

## Hero

Foto em largura/altura totais (`background-size: cover`), camada marrom translúcida, degradês de legibilidade, curvas douradas,
indicador de rolagem e onda de transição para a próxima seção. No celular o texto fica **sobre** a foto e os instrumentos continuam visíveis.
A foto vem da imagem de inspiração, tratada para remover textos/linhas e estendida para os formatos paisagem e retrato.

## Animações e acessibilidade

- GSAP + ScrollTrigger: entrada da Hero, revelações ao rolar, galeria, cards de serviços (empilhamento no celular), parallax suave.
- `prefers-reduced-motion`: animações desligadas e conteúdo sempre visível. Sem GSAP o site continua funcionando.
- HTML semântico, foco visível, navegação por teclado (abas da galeria com setas, lightbox com ← → Esc, menu com Esc e foco preso).

## Pontos de atenção (revisar antes de publicar)

1. **Foto da Hero**: foi reconstruída a partir da imagem de inspiração (que já veio com textos). Para a qualidade máxima, envie a foto original, sem texto, e substitua os dois arquivos `HERO-INSTRUMENTOS-*.jpg`.
2. **Depoimentos são fictícios** (e estão sinalizados na página). Troque pelos reais.
3. A frase da Hero foi dividida em itálico + texto leve (as palavras são exatamente as do roteiro). O texto "Deslize para conhecer" é um adicional de estilo.
4. A aba "Henna e Tintura" da galeria segue as fotos `HT-IMG`.
5. Endereço confirmado: Studio Nayra Caroline, Rua Ipanhambuçu, nº 17, Zona Leste, São Paulo.
6. O mapa embutido depende do Google Maps; se não carregar, o botão "Abrir no Google Maps" continua funcionando.

## Licenças

Fontes sob SIL Open Font License (arquivos `OFL-*.txt` em `assets/fonts`). GSAP/ScrollTrigger conforme a licença padrão da GreenSock.
