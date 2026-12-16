# OpenTaleVerse

## Estrutura e operação

- `apps/web/`: estante e leitor Vue/TypeScript. Centralize o nome, o endereço público e os títulos das páginas em `src/site.json`, exposto por `src/config.ts` e lido pelo Studio no build. A navegação usa arquivos estáticos e nenhuma história é codificada no leitor.
- `schemas/content-v1.schema.json`: contrato editorial e público; o Studio valida e o frontend gera os tipos a partir dele.
- `studio/`: CLI Python/uv; `content-source/<id>/`: texto, storyboard, manifesto, prompts, originais e mídias editoriais.
- Versione as mídias publicadas em `content-source/<id>/media/` (WebP, MP3 e registros JSON); originais e amostras de voz ficam fora do Git. Antes do commit, remova de `media/` os arquivos que nenhum registro referencia.
- O código usa MIT (`LICENSE`); o conteúdo, CC BY 4.0 (`LICENSE-CONTENT.md`). Nunca versione credenciais.
- Use `./run setup`, `./run dev`, `./run studio --help`, `./run check`, `./run build` e `./run down`. Execute as ferramentas no Compose. `.content/` guarda a exportação para desenvolvimento local; `dist/`, a do build. A IA só publica depois de perguntar ao responsável e receber a confirmação.
- O ambiente local e o site publicado mostram o mesmo conteúdo. Não crie modos de prévia, rascunho ou aprovação à parte: o que é commitado em `content-source/` vai para o build.
- Consulte `README.md` para operação, `docs/criar-conto-com-ia.md` para iniciar um novo conto e `docs/conteudo.md` para o contrato e as decisões editoriais. Mantenha o `README.md` curto: sem lista de histórias, contagens nem procedimentos de publicação; o catálogo é o site e a pasta `content-source/`.

## Design e usabilidade

- Trabalhe primeiro os fluxos de escolher um livro e ler uma cena em celular e tablet. A estante é compacta, como livros lado a lado: capa, título em inglês, tradução e selo de nível, com busca local por título e descrição (sem acentos nem maiúsculas, termo preservado em `?q=`); o leitor mantém a ilustração acima do título e do texto corrido, na mesma página. Mantenha tipografia confortável, contraste e hierarquia claros nos temas **Sistema**, **Claro** e **Escuro**.
- Use inglês americano no texto e nos títulos das cenas. Mantenha o texto selecionável, com espaços, pontuação e contrações intactos. Ao tocar no título, revele a tradução em português brasileiro no balão.
- Ao tocar numa palavra ou expressão, mostre o sentido naquela ocorrência e ofereça **Ouvir trecho** quando houver áudio. Em **Frase inteira**, mostre o original completo em inglês e, abaixo, a tradução em português brasileiro; ofereça **Ouvir frase** quando disponível. O balão não reorganiza o texto, e fechá-lo preserva o ponto de leitura. Para o leitor descobrir que as palavras são tocáveis, a primeira página mostra um balão de dica (“Toque numa palavra para traduzir”, “Clique…” com mouse) apontando para a primeira palavra ou expressão, que fica em destaque (nunca a frase inteira, para não sugerir que o toque traduz a frase). Ele aparece uma vez por abertura do livro, ocupa o lugar da nota de ajuda sem mover o texto e some ao fechar, ao tocar numa palavra, ao ouvir a página ou ao virar a página, sem guardar nada no aparelho.
- Use WCAG 2.2 AA como referência: idioma marcado, texto alternativo, foco visível, controles de áudio e navegação por teclado e leitor de tela. No texto, use as setas para navegar pelo vocabulário sem criar uma parada de Tab por palavra. Teste em celular, tablet e desktop, incluindo frases que ocupem várias linhas e ajuda aberta.
- Inicie áudio apenas por ação do leitor, carregue-o sob demanda e destaque a frase em reprodução. Preserve a leitura quando faltar imagem ou áudio. O site público é estático, sem contas, publicidade, rastreamento, câmera, microfone ou IA generativa.

## Hospedagem e desempenho

- Projete para **Cloudflare Workers Free com Static Assets**: sem Worker de aplicação, SSR ou APIs para ler, traduzir ou ouvir o conto. Exiba os livros em lotes e carregue as capas próximas à área visível. Carregue somente a história escolhida e suas mídias sob demanda.
- Publique **um WebP por ilustração**, com qualidade 80 e proporção preservada: capa 4:5 de até 640 px de largura e cena 4:3 de até 960 px. Preserve os originais e revise os detalhes importantes para o texto em celular e Full HD.
- Mantenha o MP3 mono do Studio e reaproveite a narração por cena para **Ouvir frase**. Agrupe os clipes Kokoro em blocos de até 96 KiB, sem recompressão, reutilizando clipes idênticos e preservando pronúncias distintas. O leitor baixa o bloco por ação do usuário e extrai o trecho por bytes, sem HTTP Range. Use cache imutável para arquivos identificados por hash.
- Verifique contagem e tamanho dos ativos ao incluir histórias, com teste de estante para **300 livros**. Preserve as margens de **18.000 arquivos e 20 MiB por arquivo** e confirme os limites vigentes do Workers Free antes de publicar.
- A prévia da home e da privacidade usa o banner do site em `brand/` (JPEG 1200 × 630, até 250 KiB, importado com `./run studio import-banner`), sem personagens de nenhuma história; cada história mantém a própria capa. Veja `docs/conteudo.md#banner-do-site`.
- Mantenha a página `/privacidade/` fiel ao que o leitor armazena e ao que a hospedagem processa; atualize-a quando um deles mudar.

## Revisão editorial e publicação

- Nas adaptações, preserve o conceito geral da história: premissa, conflito central, papel dos personagens principais, consequências, desfecho e lição. Simplifique a linguagem, a extensão e os detalhes conforme o nível e a faixa etária, sem inverter ou suavizar a mensagem. Se o original parecer inadequado ao público, aponte o problema e peça a decisão do responsável antes de mudar.
- Numere os prompts de arte na ordem de geração. Cada prompt é autocontido, com referências, direção de arte, dimensões e destino exatos. O responsável fornece a arte. Preserve os originais e registre origem e direitos ao importar. Não faça commit de arte provisória. Gere áudio apenas com Kokoro. Nos créditos de imagem e áudio, cite apenas a ferramenta e o OpenTaleVerse (por exemplo, “ChatGPT (OpenAI)”), nunca nomes de projetos, contas ou caminhos pessoais: o texto aparece no site.
- Inclua nos prompts a anatomia esperada para os personagens. Examine a capa e cada cena no PNG, na composição inteira e em zoom, antes de importar ou usar como referência. Confira mãos, dedos, braços, pernas, pés, asas e patas conforme a espécie: quantidade, ligação ao corpo, orientação, articulações, sobreposições e reflexos. Corrija ou regenere partes fundidas, duplicadas, deformadas, invertidas ou flutuantes; reinspecione a nova versão antes de aceitá-la.
- Em cada história, cubra todo o texto clicável com significado contextual e áudio Kokoro por palavra ou expressão. Preserve unidades de sentido (`let me in`, `fall down`) e diferencie sentidos e pronúncias por ocorrência. Regenere o áudio das cenas alteradas e confirme a cobertura antes do commit.
- Antes do commit de um conto, o responsável revisa texto, traduções, arte, áudio por escuta, direitos e adequação infantil. O commit publica o conto no próximo build; não faça commit de conto sem essa revisão.
- Para preparar um parecer, use a skill `revisao-editorial` em `.agents/skills/` e execute `./run check`. O parecer deve distinguir o que foi verificado, o que precisa de correção e o que depende de confirmação humana.
- Antes de publicar, revise privacidade e proteção infantil, incluindo LGPD e ECA Digital, e confirme o Workers Free. Só publique depois de perguntar ao responsável.
