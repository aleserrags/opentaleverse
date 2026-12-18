# 01 · Banner de compartilhamento — Vale de Histórias

- **Anexos, nesta ordem:** paisagem da estante em tema claro, sem texto nem controles (`apps/web/src/StoryValley.vue`), e banner anterior (JPEG de `brand/media/` no commit `417ba26`).
- **Ilustração sem texto:** PNG horizontal 3:2, no mínimo 1536 × 1024 px, em `brand/originals/banner-vale.png`.
- **Composição com a marca:** `brand/originals/banner.png`. O Studio recorta o centro para 1200 × 630 px.

## Copie e cole no ChatGPT

```text
Generate exactly one finished, original, TEXT-FREE landscape illustration for a children's library sharing banner. This is the background artwork only. Deliver a horizontal 3:2 PNG, at least 1536 × 1024 pixels, full bleed. NO lettering, type, words, logos, watermarks, characters, faces, people or animals anywhere. We will typeset the brand separately.

Use the narrow landscape reference for the visual identity: the terracotta-roofed windmill on the LEFT, cream castle with red pennant on the RIGHT, layers of rounded green hills, winding path, old trees and little cottage. Use the previous banner only for the idea of the open book and an enchanting painted world growing out of its pages. Ignore all its lettering. Reimagine this as a refined modern children's book endpaper in translucent watercolor, matte gouache and a hint of colored pencil on warm off-white paper. Confident simple shapes, luminous, restrained texture and beautifully clear silhouettes. Ink-blue book cover (#203353), sunlit cream pages, forest and sage greens, golden ochre, a few terracotta roofs. Tender morning light, not an orange sunset.

Composition is crucial. Keep the wide middle of the sky COMPLETELY EMPTY in pale ivory cream (#fff9eb) from 13% down to 54% of the image, across the middle 74% of its width. No elements crossing this empty space. The trees and buildings rise at the far sides only. A few tiny four-point gold stars at the outer sides. The distant hills dip gracefully toward a low central horizon at 60%. In the lower center a large open hardcover book, seen from the front, extends from 19% to 81% of the width; its curved page edges become the hills, and a winding golden path from its fold leads into the valley. A small arched stone bridge over a stream on the right. Show the book's navy binding and central fold clearly ABOVE the 86% height line. A little meadow with daisies below. Top and bottom 11% will be trimmed for a 1200 × 630 crop. One continuous landscape; no borders or opaque title panel. Leave the entire central sky blank for later typography.
```

## Composição

Em uma tela de 1536 × 1024 px, ajuste a ilustração para 1536 × 860 px a 76 px do topo. As margens de papel (`#fcf8ee`) ficam fora do recorte do Studio. Centralize os três elementos no céu, usando as fontes locais de `apps/web/src/fonts/`:

1. Símbolo de `apps/web/favicon.svg` em tema claro, largura de 120 px, a 178 px do topo.
2. **OpenTaleVerse**, 8 px abaixo do símbolo: Fraunces 760, 105 px/1,1, espaçamento de −0,045 em, cor `#203353`.
3. **Histórias em inglês com áudio e tradução.**, 17 px abaixo do nome: Nunito 710, 38 px/1,2, espaçamento de −0,012 em, cor `#244c48`.

Confira o livro inteiro no recorte horizontal e a marca e a frase na miniatura quadrada central. Importe com `./run studio import-banner --credit '…' --license '…'` e mantenha `image.alt` em `apps/web/src/site.json` de acordo com a arte.
