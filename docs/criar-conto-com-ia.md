# Como criar um conto com IA

Comece com **“Qual conto podemos criar?”** ou **“Crie uma adaptação de …”**. O responsável escolhe a história e o gerador de imagens e recebe o livro inteiro para revisão no leitor. A IA cuida das decisões editoriais e da produção entre essas etapas.

## 1. Sugerir e escolher

Se o pedido for de sugestões, consulte os títulos, as sinopses e as fontes em `content-source/` para evitar repetições, inclusive versões da mesma obra com outro nome. Procure variedade de temas, origens, protagonistas e cenários. Se o pedido indicar um nível, concentre as sugestões nele. Caso contrário, considere oportunidades em toda a [escala de A1 a C2](texto-e-traducao.md#inglês-americano-e-ritmo), inclusive níveis ainda ausentes da estante.

**Comece pelo que as famílias já conhecem.** Enquanto houver histórias famosas fora da estante e livres para adaptar, sugira primeiro essas, que uma criança ou um adulto brasileiro reconhece pelo título. A variedade e o nível ajudam a escolher entre elas. Conforme as mais populares forem entrando no acervo, abra espaço para outras, avisando quando forem pouco conhecidas.

Apresente cerca de cinco opções entre clássicos, fábulas com uma moral, contos populares, lendas e aventuras. Confira a [fonte e os direitos](texto-e-traducao.md#fonte-e-adaptação) antes de recomendar cada adaptação. Para cada opção, dê:

- título em inglês e em português, autor ou tradição e link para a edição consultada;
- premissa, tema ou lição e por que pode interessar à criança;
- faixa etária, nível de inglês sugerido, oportunidade de aprendizagem e uma ideia visual.

Recomende uma opção, explique o motivo em uma frase e aguarde a escolha. Um pedido de sugestões termina aqui. Se o responsável já pediu um conto específico ou uma história original, siga direto para o planejamento.

## 2. Planejar o livro

Respeite as preferências já informadas. Decida os demais detalhes sem pedir o preenchimento de um formulário. Consulte [texto e tradução](texto-e-traducao.md) e [direção de arte](direcao-de-arte.md). Registre em `content-source/<id>/storyboard.md`:

1. Sinopse com o desfecho, fonte, decisões de adaptação, faixa etária, nível e foco de aprendizagem.
2. Proposta visual do livro e ficha dos personagens, objetos e lugares recorrentes.
3. Sequência de cenas e referências necessárias. Uma linha por cena costuma bastar:

| Cena | O que acontece e o que a criança pode inferir | Emoção e gesto | Enquadramento | Referências e mudanças |
| --- | --- | --- | --- | --- |
| `lost-key` | A chave cai no riacho e afunda | Susto, olhos abertos e olhar para baixo | Vista elevada da ponte | `bridge-base.png` e capa; chave sob a água |

Escolha o número de cenas pelo ritmo da história. Confira se cada virada de página traz uma descoberta, ação ou consequência. Se duas cenas dizem e mostram a mesma coisa, combine-as ou mude o momento ilustrado.

## 3. Produzir sem aprovações intermediárias

1. **Texto.** Prepare `story.json` segundo o [contrato](conteudo.md#arquivos-de-uma-história). Releia a narrativa inteira em cada idioma, confira o nível e complete o vocabulário antes de sintetizar a fala.
2. **Arte.** Prepare `images.json` e os [prompts](direcao-de-arte.md#como-montar-cada-prompt). Antes da primeira geração, confirme a escolha do gerador uma vez, se ainda estiver em aberto. Siga a ordem de dependências do storyboard. Faça a [revisão visual](revisao-de-arte.md) de cada resultado antes de usá-lo como referência ou [importá-lo](conteudo.md#ilustrações). Ajuste o texto alternativo à imagem aceita.
3. **Narração.** Gere [áudio com Kokoro](conteudo.md#áudio) para o livro completo. Confira a cobertura e trate as dúvidas de pronúncia.
4. **Leitor.** Rode `./run dev` e abra `/historia/<id>/`. Confira a sequência de páginas, ilustrações, títulos, traduções, balões e controles de áudio. Resolva problemas encontrados na produção e limpe [mídias sem referência](conteudo.md#mídias-e-distribuição).
5. **Entrega.** Faça a [revisão editorial](revisao-editorial.md) e entregue o link local direto para o livro com o parecer curto. Se precisar corrigir um bloqueio durante a produção, atualize os itens afetados e repita as verificações pertinentes antes de entregar.

Não pare para aprovar sinopse, texto, voz, storyboard, capa ou cenas. Interrompa apenas por uma decisão indispensável, como direitos incertos, conflito entre fidelidade e adequação infantil ou um impedimento técnico que exija intervenção. Apresente o problema concreto e as alternativas de uma vez.

## 4. Incorporar o retorno

Ao retomar, leia os arquivos existentes e identifique o que falta. Preserve os IDs e as versões aceitas. Para ajustes solicitados, confira as dependências: uma frase pode afetar tradução, vocabulário e áudio; uma ilustração pode afetar prompt, texto alternativo e registro de mídia. Evite refazer etapas independentes.

Entregue o livro atualizado para a [revisão humana](revisao-editorial.md#revisão-humana). O trabalho de criação termina antes do commit e da publicação.
