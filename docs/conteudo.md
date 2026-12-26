# Contrato e fluxo editorial

## Arquivos de uma história

Crie `content-source/<id>/story.json`, `images.json` e `prompts/`. O `story.json` de [Os Três Porquinhos](../content-source/the-three-little-pigs/story.json) é um exemplo validado por `./run studio validate`. Use `schemaVersion: 1` e versione o conteúdo no campo `version`. Preserve IDs ao corrigir texto; uma ocorrência é identificada pela história, cena, frase e ID da anotação.

- Escreva o `title` de cada cena em inglês e registre a tradução brasileira em `titlePt`. O leitor mostra o título em inglês e, ao tocar nele, revela a tradução e oferece o áudio. O nome da história funciona do mesmo jeito. Sem `titlePt` e sem áudio, o título da cena aparece como texto simples.
- A frase `en` é exibida integralmente e `pt` contém sua tradução. Cada anotação tem `match` literal e `meaning` contextual; quando o mesmo texto ocorre mais de uma vez na frase, informe `occurrence` (começa em 1). Não sobreponha seletores. Anote como um só trecho expressões como `Let me in`: tocar em qualquer palavra desse trecho abre seu significado completo e o áudio do conjunto.
- **Traduzir página** (**Traduzir** em telas pequenas) mostra `titlePt` abaixo do título e cada `pt` logo abaixo do respectivo `en`. Mantenha o mesmo trecho em cada par de frases: durante a narração, o leitor destaca o par inteiro.
- Cubra todas as palavras da história, individualmente ou dentro de expressões anotadas. No ambiente local, palavras ainda fora de `words` abrem a ajuda da frase. `validate` e o build exigem que nenhum trecho de texto alfanumérico fique fora das anotações e que cada anotação tenha seu clipe.
- `speech` pode conter a forma de síntese da frase, inclusive marcação Kokoro como `[can](/kən/)`. `titleSpeech` faz o mesmo para o nome da história ou o título de uma cena, e `phonemes` pode sobrescrever a pronúncia isolada de uma anotação. Essas instruções não são exportadas para o leitor.
- O manifesto `images.json` dá a cada imagem um ID, caminho do prompt, original PNG, tamanho desejado e texto alternativo. A capa e cada cena apontam para esses IDs.
- O [JSON Schema v1](../schemas/content-v1.schema.json) descreve `EditorialStory`, `Story` e `Catalog`. O Studio valida IDs, ocorrências, mídias, hashes, dimensões e marcas de tempo antes da exportação. A projeção pública guarda intervalos de caracteres Unicode `[start,end)`, em vez de inserir marcas no texto.

## Arte e áudio

1. Escreva storyboard, ficha visual, manifesto e um prompt autocontido para cada imagem. Numere os prompts por ordem de primeira aparição, da capa (`prompts/01-cover.md`) às cenas. Indique os anexos e o papel de cada um, descreva a cena e a direção de arte em um bloco pronto para copiar e inclua formato, dimensões e destino do arquivo. Veja o [storyboard de Os Três Porquinhos](../content-source/the-three-little-pigs/storyboard.md). A IA gera e revisa os PNGs e os salva em `content-source/<id>/originals/`.
2. Importe cada arquivo, passando a autoria/origem e a licença ou licença de uso verificada. Exemplo de comando (substitua os dois valores):

   ```sh
   ./run studio import-image the-three-little-pigs cover \
     --credit 'Origem e autoria verificadas' --license 'Licença de publicação verificada'
   ```

    O Studio mantém o PNG, valida a proporção e a resolução do original e registra SHA-256 e créditos em `media/images/`. Publica um único WebP por ilustração, com qualidade 80 e sem ampliar o original: largura de até 640 px na capa (640 × 800 a 4:5) e 960 px nas cenas (960 × 720 a 4:3).
3. Compare por escuta `af_heart`, `af_bella` e `am_michael` em `voice-samples/` e gere as cenas com uma única voz; a padrão é `af_heart`. Escute a história inteira, as frases reutilizadas e o vocabulário; confirme contrações, nomes e sentidos com pronúncia diferente. Regere o áudio das cenas sempre que alterar suas frases ou anotações.

   O nome da história e os títulos das cenas têm clipes próprios, registrados em `media/audio/_titles.json`. `./run studio audio <id>` gera as cenas e os títulos; `--titles` gera só os títulos, sem tocar na narração, e é o comando a usar depois de mudar um `title` ou `titleSpeech`. O build exige todos.
4. O Kokoro 0.9.4 usa os pesos v1.0 com revisão `f3ff3571791e39611d31c381e3a41a3af07b4987`, CPU e velocidade 0,92. Gera PCM de 24 kHz por frase; o Studio concatena as frases com 380 ms de pausa, codifica MP3 mono a 48 kbps e verifica a duração PCM ao decodificar. Áudios gerados antes dessa taxa continuam a 64 kbps; cada registro informa a sua em `synthesis.bitrateKbps`. Os marcadores de frase vêm do número de amostras. O JSON editorial de áudio registra fonemas e a estimativa de tempo do último token para inspeção. Essas estimativas podem terminar antes do PCM e não são usadas para destacar palavras.

A arte original e os áudios sintetizados com Kokoro são publicados sob [CC BY 4.0](../LICENSE-CONTENT.md). Registre a origem e os direitos nos metadados de cada imagem e, para o áudio, nas fontes do conto. Confirme os direitos de materiais de terceiros, quando houver.

O Git guarda texto, schema, prompts, manifesto e as mídias publicadas em `content-source/<id>/media/`, que são a versão oficial de cada conto. Os originais ficam fora do Git: são necessários para reimportar, mas o build trabalha com as cópias otimizadas.

Ao reimportar uma imagem ou regerar um áudio, o arquivo anterior permanece na pasta. Antes do commit, remova de `media/` os arquivos que nenhum registro JSON referencia. Cada versão commitada continua no histórico do Git.

## Banner do site

A prévia da home, do índice e da página de privacidade (WhatsApp, redes sociais e buscadores) usa uma imagem que representa o site, sem personagens de nenhuma história. Cada história mantém a própria capa.

- `brand/prompts/01-banner.md` guarda o prompt e a direção de arte. A IA gera o PNG e o salva em `brand/originals/banner.png` (fora do Git, 3:2, no mínimo 1536 × 1024 px), com o essencial na faixa central, porque o Studio recorta do centro.
- `./run studio import-banner --credit '…' --license '…'` publica um único JPEG de **1200 × 630 px** (1,91:1) em `brand/media/`, com no máximo **250 KiB** (limite prático dos apps de mensagem), e registra origem, licença e SHA-256 em `brand/media/banner.json`. Uma nova importação substitui o arquivo anterior.
- O build publica o JPEG em `/media/` com nome por hash e cache imutável, de modo que trocar o banner troca a URL e os apps leem a imagem nova. `validate` e o build conferem o registro, as dimensões e o tamanho.
- O texto alternativo fica em `image.alt` no [`site.json`](../apps/web/src/site.json). O `og:image` e o `twitter:image` apontam para o mesmo arquivo; o cartão do X é grande só para imagens largas, e as capas verticais usam o cartão pequeno.
- Sem banner importado (por exemplo, em um fork), a home, o índice e a privacidade usam a primeira capa do catálogo.
- O JPEG é exceção à regra de um WebP por ilustração, que continua valendo para as histórias: Facebook, X e LinkedIn não leem WebP de forma consistente.

## Revisão antes do commit

O commit de um conto o inclui no próximo build. Antes dele, o responsável confirma o texto no nível declarado, as traduções, a adequação infantil, a continuidade e a composição da arte, a escuta do áudio e os direitos sobre as mídias.

Em adaptações, confirme que a obra de referência está em domínio público (no Brasil, o prazo do [art. 41 da Lei 9.610/1998](https://www.planalto.gov.br/ccivil_03/leis/l9610.htm) é de 70 anos após a morte do autor) e registre a referência em `sources` no `story.json`. Escreva texto próprio e não reutilize imagens de edições existentes. Confirme a base de direitos e a licença de cada imagem.

Antes de publicar, revise a [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) e o [ECA Digital](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15211.htm), incluindo o que a hospedagem registra, a finalidade e retenção desses dados, a comunicação a responsáveis e os controles aplicáveis. A aplicação em si serve conteúdo estático, sem contas, cookies de leitura, publicidade, rastreadores ou acesso à câmera ou microfone. Essa decisão técnica não substitui a revisão para a publicação.

## Mídias e distribuição

O repositório contém o código, o conteúdo em texto e as mídias publicadas: imagens WebP, áudios MP3 e seus registros. Um clone traz tudo o que o desenvolvimento local e o build precisam. Os PNGs originais e as amostras de voz não são distribuídos.

O código usa [MIT](../LICENSE). Textos, traduções, prompts, ilustrações e áudios usam [CC BY 4.0](../LICENSE-CONTENT.md). Confirme os direitos de materiais de terceiros antes de incluí-los.

## Publicação estática

- `./run build` gera `dist/` com o título, a descrição e a prévia de cada página, o `sitemap.xml` e o `robots.txt`. Os textos das páginas ficam em [`apps/web/src/site.json`](../apps/web/src/site.json).
- O Studio limita a saída a **18.000 arquivos** e **20 MiB por arquivo**, abaixo dos [limites do Workers Free](https://developers.cloudflare.com/workers/platform/limits/#static-assets).
- O [`wrangler.jsonc`](../wrangler.jsonc) define como o `dist/` é servido: `html_handling: auto-trailing-slash` e `not_found_handling: 404-page`, com o `404.html` gerado. O build e os testes o validam (`studio/opentaleverse/static.py`): só `name` e `compatibility_date` são livres, e `workers_dev` e `preview_urls` devem ficar desligados, então o site só responde no domínio ligado ao Worker na hospedagem. Quem publicar sem domínio próprio precisa ajustar o arquivo e essa validação. O Studio lê o arquivo como JSON puro: não use comentários.

## Decisões de arquitetura

- O catálogo (`catalog.json`) referencia capas e um JSON com hash por história. A estante apresenta cinco fileiras por vez, conforme o número de colunas da grade, e carrega capas próximas à área visível. Enquanto houver mais livros, o contador e a barra de progresso acompanham **Mostrar mais livros**. Ao abrir um livro, a estante registra a posição na entrada atual do histórico para restaurá-la ao voltar.
- A busca local por títulos e descrição (`?q=`) pode ser combinada com o filtro de nível (`nivel`), exibido quando o catálogo tem mais de um nível. Ambos consideram o acervo inteiro e reiniciam a exibição no primeiro lote. O leitor baixa apenas a história escolhida e a imagem da cena atual. As funções de leitura usam apenas Static Assets no Cloudflare Workers Free, com teste de estante para 300 livros.
- O Studio gera **Todas as histórias** (`/historias/`) em ordem alfabética pelo título em inglês, com tradução, nível e links HTML para cada livro. O título abre o leitor e a seta ao lado revela a sinopse (`description`), já incluída no HTML em um `<details>` fechado. O índice é acessível pelo rodapé e pelo `sitemap.xml`. A lista e as sinopses funcionam sem JavaScript e dispensam o download das capas e do `catalog.json`; abrir o leitor requer JavaScript.
- A narração é buscada por cena a pedido do leitor. **Ouvir frase** reaproveita o MP3 e usa as marcas de tempo. O Studio agrupa clipes de vocabulário em arquivos binários de até 96 KiB na exportação: cada anotação aponta para um intervalo de bytes em um bloco. Cada história tem um orçamento de 59 arquivos (ilustrações, narrações, blocos, JSON e página), para que 300 caibam no limite do `dist/`. Quando passa disso, o Studio aumenta os blocos das cenas depois da primeira, em passos de 32 KiB até 224 KiB, mantendo a primeira cena e os títulos em 96 KiB; se ainda não couber, a exportação avisa. O leitor baixa o bloco sob demanda e usa `Blob.slice` para tocar os bytes originais do MP3, sem recompressão nem HTTP Range. Clipes maiores podem ser publicados individualmente.
- Os clipes do nome da história e dos títulos são publicados em blocos como os de vocabulário e baixados só quando o leitor toca em **Ouvir título**. **Ouvir página** narra apenas as frases.
- Na mesma geração e com a mesma voz, anotações com texto e fonemas idênticos apontam para o mesmo clipe. Formas com pronúncia diferente, como `can` verbo e `can` substantivo, permanecem separadas. A exportação reaproveita clipes idênticos e publica somente arquivos referenciados, com nomes por hash. Acompanhe contagem e tamanho dos ativos por história e valide o `dist/` dentro das margens de [Publicação estática](#publicação-estática).
- O desenvolvimento local lê `.content/` e o build usa a mesma exportação, exigindo mídias e vocabulário completos. A produção gera HTML de entrada para cada `/historia/<id>/` e um `404.html`, permitindo URLs diretas e erros HTTP reais para recursos ausentes, sem Worker script. O catálogo é revalidado no cache; pacote, história e mídias são imutáveis por hash.
- O catálogo inclui todos os contos de `content-source/`. O Studio compara a saída a uma lista de arquivos esperados, verifica os limites e registra checksums locais após os testes do build. Adicionar uma história é trabalho de conteúdo, sem mudança de código no leitor.
