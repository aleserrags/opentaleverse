# Como criar um conto com IA

Use este roteiro no OpenCode para criar um conto no padrão de [Os Três Porquinhos](../content-source/the-three-little-pigs/story.json). O [guia de conteúdo](conteudo.md) detalha o contrato editorial e os comandos do Studio.

## 1. Comece pelo briefing

Copie o pedido abaixo, preencha os campos e envie à IA:

```text
Prepare um conto ilustrado para o OpenTaleVerse seguindo AGENTS.md e docs/criar-conto-com-ia.md.

Ideia ou título provisório: [...]
Tipo: original ou adaptação de [...]
Fonte e base de direitos (se for adaptação): [...]
Faixa etária: [...]
Nível de inglês (CEFR): [...]
Objetivo de aprendizagem (vocabulário, expressões ou estruturas): [...]
Tom e extensão desejados: [...]

Comece com uma sinopse e uma proposta de cenas. Indique dúvidas de direitos
ou de adequação ao público antes de avançar para os arquivos editoriais.
```

A faixa etária orienta a adequação do conteúdo; o nível de inglês orienta a linguagem. Use Os Três Porquinhos como referência de qualidade. A quantidade de cenas e o estilo visual dependem do conto.

## 2. Prepare o texto e a arte

Nas adaptações, preserve o conceito geral da história, conforme a regra de [revisão editorial](../AGENTS.md#revisão-editorial-e-publicação).

1. **Texto e vocabulário.** Em `content-source/<id>/story.json`, escreva títulos e frases em inglês americano com traduções naturais em português brasileiro. Preserve IDs em revisões e anote todo o texto clicável com significado contextual. Agrupe expressões que perdem o sentido palavra por palavra e diferencie sentidos por ocorrência, como `can` em “I can build” e “a can of paint”.
2. **Storyboard e prompts.** Crie `storyboard.md`, `images.json` e `prompts/`. Para cada cena, indique o que a criança deve conseguir inferir pela imagem e escreva um texto alternativo. Defina a ficha visual dos personagens e cenários. Para cada lugar que se repete, planeje um [fundo base](revisao-de-arte.md#fundo-base-e-composição-local), gerado antes das cenas que o usam. Planeje a primeira e a última imagem como começo e fim: a última mostra o desfecho, sem suspense nem conflito aberto, para o leitor perceber pela imagem que a história acabou, mesmo que o texto já diga isso ([regra](../AGENTS.md#revisão-editorial-e-publicação)). Numere os prompts a partir da capa (`01-cover.md`); cada bloco deve funcionar sozinho e indicar os anexos exatos, o que preservar deles, a direção de arte e o arquivo de entrega. Veja o [storyboard de Os Três Porquinhos](../content-source/the-three-little-pigs/storyboard.md).
3. **Imagens geradas pela IA.** A IA gera os PNGs, um por prompt e na ordem, e os salva em `originals/`: capa 4:5 (referência: **1200 × 1500 px**) e cenas 4:3 (referência: **1440 × 1080 px**), conforme `images.json`. Antes de importar ou usar uma imagem como referência, siga o [roteiro de revisão de arte](revisao-de-arte.md): ação natural e legível, anatomia em zoom, com o lado das mãos abertas, e continuidade de roupas e cenário entre as cenas. Importe com `./run studio import-image <id> <imagem> --credit '…' --license '…'`, preenchendo o crédito, a origem e a licença verificados. O Studio preserva os originais e gera um WebP otimizado por ilustração. Não faça commit de arte provisória.

## 3. Gere o áudio e valide

Use `./run studio voice-samples <id>` para comparar as vozes do Kokoro e `./run studio audio <id> --voice <voz>` para gerar a narração, as pronúncias e o áudio do nome da história e dos títulos com uma voz consistente. Se o texto ou o vocabulário mudar, regenere as cenas afetadas com `--scene <cena>`; se mudar o nome da história ou um título, use `--titles`. Corrija a pronúncia de um título com `titleSpeech`.

Rode `./run dev` e abra o conto no leitor: confira o nome e os títulos, com tradução e **Ouvir título**, o apoio visual, **Ouvir trecho** e **Frase inteira** com inglês e português. Depois rode `./run check` e use a skill `revisao-editorial` para preparar o parecer.

## 4. Revise e faça o commit

1. **Revisão.** O responsável confere os itens da [revisão antes do commit](conteudo.md#revisão-antes-do-commit). O commit inclui o conto no próximo build.
2. **Limpeza.** Remova de `media/` os arquivos que nenhum registro JSON referencia.
3. **Commit.** Versione juntos o conteúdo do conto e a pasta `media/`. Os PNGs originais e as amostras de voz ficam fora do Git.
