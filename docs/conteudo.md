# Contrato de conteúdo e Studio

Para produzir um livro, siga o [fluxo de criação](criar-conto-com-ia.md). Este guia descreve o que o Studio lê, valida e publica. Execute os comandos na raiz, substituindo os campos entre `<…>`.

## Arquivos de uma história

Em `content-source/<id>/`, mantenha `story.json`, `storyboard.md`, `images.json`, `prompts/` e `media/`. O [JSON Schema v1](../schemas/content-v1.schema.json) descreve `EditorialStory`, `Story` e `Catalog`. Veja o [exemplo de Os Três Porquinhos](../content-source/the-three-little-pigs/story.json).

- **Identificação:** use `schemaVersion: 1`, `version` no formato `1.0.0` e `id` igual ao nome da pasta. Preserve IDs nas correções. Uma ocorrência é identificada por história, cena, frase e anotação.
- **Catálogo:** preencha `title`, `titlePt`, `level` ([A1 a C2](texto-e-traducao.md#inglês-americano-e-ritmo)), `description`, `cover`, `license` e `sources`. Cada fonte tem `title`, `url` HTTPS e `license`. Registre as [fontes da adaptação](texto-e-traducao.md#fonte-e-adaptação) e a procedência do áudio.
- **Cenas:** cada item de `scenes` contém `id`, `title`, `image` e `sentences`. Inclua `titlePt` nas novas cenas. Cada frase tem `id`, original `en`, tradução `pt` e anotações `words`.
- **Anotações:** use `id`, `match` literal e `meaning` contextual. Para texto repetido na mesma frase, indique `occurrence` em cada uso, contando a partir de 1. Respeite maiúsculas, limites de palavra, apóstrofos e contrações. Não sobreponha seletores. Veja [vocabulário por ocorrência](texto-e-traducao.md#vocabulário-por-ocorrência).
- **Validação:** `./run studio validate` e o build exigem cobertura de todo texto alfanumérico das frases e um clipe por anotação. O Studio confere IDs, seletores, mídias, hashes, dimensões e marcas de tempo. A projeção pública guarda intervalos Unicode `[start,end)` sem inserir marcas no texto.

## Ilustrações

`images.json` contém exatamente os IDs referenciados em `cover` e nos campos `image` das cenas. Para cada um, registre `prompt`, `original` (`<id-da-imagem>.png`), `width`, `height` e `alt`. O texto alternativo em português descreve a ação e os detalhes visíveis necessários para compreender a página.

- Numere os arquivos de `prompts/` pela primeira aparição de cada imagem publicada: `01-cover.md`, `02-<id-da-imagem>.md` e assim por diante. O Studio também aceita nomes antigos sem número.
- Para referências internas, use `prompts/00-<nome>.md` e `originals/<nome>.png`, fora do manifesto e de `media/`. Registre no storyboard a ordem de geração pelas dependências. Uma referência só precisa estar pronta antes das imagens que a utilizam.
- Prepare o [prompt completo](direcao-de-arte.md#como-montar-cada-prompt). Salve o PNG estático em `originals/`. Após a [revisão visual](revisao-de-arte.md), importe cada imagem publicada com os créditos e os direitos verificados:

```sh
./run studio import-image <id> <id-da-imagem> \
  --credit '…' --license '…'
```

O Studio verifica a proporção exata e a resolução mínima do manifesto, preserva o original e registra SHA-256, dimensões e créditos em `media/images/`. Publica um WebP por ilustração, qualidade 80, sem ampliar o original: capa até 640 × 800 px e cena até 960 × 720 px. Confira no leitor se os detalhes importantes permanecem legíveis em celular e Full HD.

## Áudio

Gere a narração e os clipes exclusivamente com Kokoro. Escolha uma voz para todo o conto entre `af_heart` (padrão), `af_bella` e `am_michael`. Para compará-las por escuta, use `./run studio voice-samples <id>` e os arquivos de `voice-samples/`. Mantenha a mesma voz também nas correções.

| Alteração | Comando |
| --- | --- |
| Livro novo ou troca de voz | `./run studio audio <id> --voice <voz>` |
| Qualquer alteração em `sentences`, inclusive tradução, anotação ou pronúncia | `./run studio audio <id> --voice <voz> --scene <cena>` (repita `--scene` para mais cenas) |
| `title` ou `titleSpeech` do livro ou de uma cena | `./run studio audio <id> --voice <voz> --titles` |

`--scene` e `--titles` são opções mutuamente exclusivas. A geração completa inclui ambos. Os clipes do nome e dos títulos ficam registrados em `media/audio/_titles.json`. O build exige todos.

Para corrigir uma pronúncia, use `speech` na frase (por exemplo, `[can](/kən/)`), `titleSpeech` em um título e `phonemes` na anotação isolada. Essas instruções não são exportadas para o leitor.

O Kokoro 0.9.4 usa os pesos v1.0 na revisão `f3ff3571791e39611d31c381e3a41a3af07b4987`, CPU e velocidade 0,92. O Studio concatena o PCM de 24 kHz das frases com 380 ms de pausa, codifica MP3 mono a 48 kbps e verifica a duração PCM ao decodificar. Gravações anteriores a 64 kbps continuam válidas; consulte `synthesis.bitrateKbps`. As marcas de frase vêm da contagem de amostras. `trace` registra os fonemas e a estimativa do fim do último token para inspeção, sem controlar o destaque no leitor.

## Mídias e distribuição

Registre origem e direitos de cada imagem nos metadados e do áudio nas fontes do conto. Nos créditos públicos de geração, cite apenas as ferramentas utilizadas e o OpenTaleVerse. Confira a compatibilidade dos materiais de terceiros com a [licença do conteúdo](../LICENSE-CONTENT.md).

Versione juntos os arquivos editoriais e as mídias publicadas em `media/` (WebP, MP3 e registros JSON). Preserve os PNGs e as amostras de voz fora do Git. Um clone contém tudo de que o desenvolvimento e o build precisam; para reimportar uma imagem é necessário o PNG.

Reimportar uma imagem ou gerar áudio novamente deixa a versão anterior na pasta. Antes do commit, remova de `media/` somente os arquivos que nenhum registro JSON referencia. Confira também os clipes compartilhados entre cenas e títulos.

## Banner do site

A prévia da home, do índice e da página de privacidade usa uma imagem que representa o site, sem personagens de nenhuma história. Cada história mantém a própria capa.

- `brand/prompts/01-banner.md` guarda o prompt e a direção de arte. Salve o PNG em `brand/originals/banner.png` (fora do Git, 3:2, no mínimo 1536 × 1024 px), com o essencial na faixa central, porque o Studio recorta do centro.
- `./run studio import-banner --credit '…' --license '…'` publica um único JPEG de **1200 × 630 px** (1,91:1) em `brand/media/`, com no máximo **250 KiB**, e registra origem, licença e SHA-256 em `brand/media/banner.json`. Uma nova importação substitui o arquivo anterior.
- O build publica o JPEG em `/media/` com nome por hash e cache imutável. `validate` e o build conferem o registro, as dimensões e o tamanho. O JPEG atende à compatibilidade com prévias de redes sociais e aplicativos de mensagem.
- O texto alternativo fica em `image.alt` no [`site.json`](../apps/web/src/site.json). `og:image` e `twitter:image` apontam para o mesmo arquivo; o cartão do X é grande para imagens largas e pequeno para as capas verticais.
- Sem banner importado (por exemplo, em um fork), a home, o índice e a privacidade usam a primeira capa do catálogo.

## Publicação estática

`./run build` gera `dist/` com título, descrição e prévia por página, `sitemap.xml` e `robots.txt`. Os textos das páginas ficam em [`apps/web/src/site.json`](../apps/web/src/site.json).

- O Studio limita o `dist/` a **19.500 arquivos** e **20 MiB por arquivo**. O total inclui os arquivos compartilhados do site. Para acomodar 300 livros, a média por história precisa ficar abaixo de 65 arquivos. Confira contagem e tamanho dos ativos ao incluir histórias. Antes de publicar, confirme o plano Workers Free e seus [limites vigentes](https://developers.cloudflare.com/workers/platform/limits/#static-assets).
- O [`wrangler.jsonc`](../wrangler.jsonc) define `html_handling: auto-trailing-slash` e `not_found_handling: 404-page`, com o `404.html` gerado. O build e os testes validam a configuração em `studio/opentaleverse/static.py`: só `name` e `compatibility_date` são livres. `workers_dev` e `preview_urls` ficam desligados. Quem publicar sem domínio próprio precisa ajustar o arquivo e essa validação. O Studio lê JSON puro, sem comentários.
- Verifique a [revisão dos contos](revisao-editorial.md#revisão-humana) e, separadamente, a privacidade e a proteção infantil à luz da [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) e do [ECA Digital](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15211.htm). Confira registros da hospedagem, finalidade, retenção, comunicação a responsáveis e controles aplicáveis. Use fontes oficiais e exponha as pendências antes de pedir autorização.

## Decisões de arquitetura

- `catalog.json` referencia capas e um JSON com hash por história. O [leitor](leitor.md) baixa apenas a história escolhida e a imagem da cena atual. O Studio gera `/historias/` em HTML e o inclui no `sitemap.xml`. O índice dispensa `catalog.json`; o leitor requer JavaScript.
- A narração é buscada por cena. **Ouvir frase** reaproveita o MP3 com as marcas de tempo. O Studio agrupa clipes de vocabulário e títulos em blocos de até 96 KiB. Cada clipe tem um intervalo de bytes no bloco. Se a história ultrapassar a meta de **65 arquivos** (ilustrações, narrações, blocos, JSON e página), o Studio aumenta os blocos das cenas depois da primeira em passos de 32 KiB até 224 KiB, mantendo a primeira cena e os títulos em 96 KiB. Se ainda ultrapassar a meta, a exportação avisa e continua.
- O leitor baixa o bloco sob demanda e usa `Blob.slice` para tocar os bytes originais do MP3, sem recompressão nem HTTP Range. Clipes maiores podem ser publicados individualmente. Na mesma geração e com a mesma voz, texto e fonemas idênticos compartilham o clipe. Pronúncias diferentes ficam separadas.
- O catálogo é revalidado no cache. Pacote, histórias e mídias identificados por hash usam cache imutável. A produção gera HTML de entrada para cada `/historia/<id>/` e um `404.html`, permitindo URLs diretas e erros HTTP reais.
- `./run studio export` atualiza `.content/` e tolera mídias ou vocabulário incompletos durante a edição. O build exige conteúdo completo, publica somente arquivos referenciados, compara a saída com a lista esperada, verifica os limites e registra checksums locais após os testes.
