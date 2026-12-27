# Revisão de arte

Este roteiro vale para toda capa e cena gerada pela IA, antes de importar a imagem ou de usá-la como referência, e é o que a skill `revisao-editorial` repete no parecer. As regras curtas estão em [`AGENTS.md`](../AGENTS.md#revisão-editorial-e-publicação); aqui estão o procedimento e os modelos de tabela.

## Antes dos detalhes

Veja a imagem inteira no tamanho do leitor. A ação do texto precisa se entender de relance e parecer natural: a mão que segura, joga ou abraça mostra como faz isso. Uma imagem com a anatomia em ordem e a ação estranha também precisa de correção.

Na primeira e na última cena, confira também o começo e o fim, olhando a imagem sem o texto: a primeira apresenta de quem é a história e onde ela começa, e a última se lê como um final, com o conflito resolvido. Se a última der a impressão de que ainda falta história, é defeito, mesmo que ilustre bem uma frase do texto.

## Princípios

1. **Descreva antes de julgar.** Escreva o que vê (quantos dígitos, de que lado está o polegar, onde está o bolso) e só depois conclua. “Conferido” ou “ok” sem observação concreta não vale.
2. **Preveja, depois olhe.** Descubra o dono do braço e a orientação do corpo por pistas independentes da mão (ombro, botões, bolsos, rosto) e escreva onde o polegar deve ficar **antes** de abrir o recorte da mão. Prever depois de ver a mão é absolver a imagem. Nunca escolha a leitura do corpo que faz a mão “dar certo”.
3. **O defeito mais frequente é o lado da mão oposto ao do braço.** Uma mão direita num braço esquerdo tem cinco dedos, boa textura e continua errada; o polegar é quem a denuncia. Desenho bonito não prova o lado: suspeite de toda mão visível, em especial das estendidas, abertas ou que seguram um objeto.
4. **Contar não basta.** Cinco dígitos longos em leque, sem polegar reconhecível, também são defeito.
5. **O primeiro olhar conta.** Se à primeira vista o polegar parece estar do lado errado, ou se há dois dígitos curtos e grossos nas pontas opostas do leque, é defeito, mesmo que uma leitura cuidadosa o absolva: o leitor humano vê a imagem uma vez, de relance.
6. **Dúvida não é defeito.** Se, depois do procedimento, não houver defeito claro, não refaça só por isso: mantenha a imagem e mostre a dúvida ao responsável na revisão final.
7. **Revise por imagem e por conjunto.** Depois de cada imagem, faça as [passadas por conjunto](#passadas-por-conjunto). Uma imagem refeita volta ao início do procedimento.

## Mãos

Faça isto para cada mão aberta, estendida ou vista de lado, e para qualquer outra que cause dúvida à primeira vista, em zoom (recorte de ao menos 100 px de lado, ampliado 400% ou mais). Numa mão fechada ou que envolve algo (alça, cabo, bicho no colo), basta conferir de que braço ela sai, se os dedos à vista fazem sentido e se a pegada é natural.

1. **Dono do braço.** Siga o braço até o ombro e use a orientação do tronco, não a posição da mão.
   - De frente para quem vê, o braço à esquerda da imagem é o direito; de costas, é o esquerdo.
   - De perfil voltado para a direita da imagem, o braço da frente (o mais próximo de quem vê) é o direito; voltado para a esquerda, é o esquerdo.
   - Em três quartos, a frente do corpo é onde estão os botões, os bolsos, o rosto e os laços; o braço mais próximo de quem vê é o do lado que aparece mais. Um braço que pende junto à borda de trás do tronco é o de trás, mesmo que a mão fique na frente da imagem.
2. **Previsão.** Antes de abrir o recorte, escreva: “braço esquerdo (ou direito); com os dedos para cima e dorso (ou palma) à vista, o polegar deve ficar à direita (ou à esquerda)”. É a linha “polegar esperado” da tabela, e ela não pode ser preenchida depois.
3. **Recortes.** Gere o recorte da mão, o girado até os nós dos dedos apontarem para cima e o espelhado (veja os comandos abaixo) e **abra os três como imagem**. Girar e espelhar de cabeça não vale: foi assim que mãos erradas passaram numa revisão.
4. **Face visível.** *Dorso:* nós dos dedos, pele lisa, sem almofadas nem linhas, unhas só nas pontas dobradas. *Palma:* almofadas, linhas e dedos que se curvam para quem vê.
5. **Lado do polegar.** Com os dedos para cima e o dorso à vista, a mão direita tem o polegar à esquerda e a mão esquerda o tem à direita; com a palma à vista, o contrário. Compare com a previsão do passo 2.
6. **Teste do espelho.** Olhe o recorte espelhado. Se só a versão espelhada obedece ao passo 5 para aquele braço, a mão está invertida.
7. **Primeiro olhar.** Diga qual dígito parece o polegar à primeira vista, sem consultar a previsão. Se não for o que o passo 8 indica, ou se for o oposto da previsão, é defeito.
8. **Polegar.** Quando aparece, é reconhecível: nasce mais perto do pulso que os outros dedos, é mais curto e mais grosso que o indicador e abre num ângulo próprio. Numa mão aberta ou apoiada ele precisa aparecer; quatro dedos paralelos de tamanho parecido (“luva”), cinco dedos longos em leque ou **dois dígitos curtos e grossos nas pontas opostas do leque** (nenhum se impõe como polegar) são defeito. **Polegar escondido não é defeito** quando a mão está fechada ou envolve algo e o polegar fica do outro lado (o punho na alça de uma lata, visto pelo dorso), nem quando um objeto ou outro membro o cobre. Mãos que apenas repousam, sobre o ombro, o braço ou o colo, mostram o polegar.
9. **Dedos.** Conte quatro dedos mais o polegar, com comprimentos coerentes (mindinho o mais curto, médio o mais longo) e ligados à palma.
10. **Pares.** As duas mãos de um personagem devem ser espelhadas, não cópias. Gire uma delas: se coincide com a outra sem espelhar, têm a mesma lateralidade e uma está errada.

### Mão vista de lado

Palma para cima sob um objeto, aperto de mão e mão no joelho mostram a mão pelo lado, e aí é fácil achar que “o polegar está certo” sem saber que lado do dono está voltado para quem vê:

| O dono está | O lado do dono voltado para quem vê é o |
| --- | --- |
| de perfil, voltado para a esquerda da imagem | esquerdo |
| de perfil, voltado para a direita da imagem | direito |
| de frente | direito do dono à esquerda da imagem, esquerdo à direita |
| de costas | direito do dono à direita da imagem, esquerdo à esquerda |

- **Palma para cima, dedos à frente do dono:** o polegar fica no lado de mesmo nome (o da mão esquerda, no lado esquerdo do dono). Se esse lado está voltado para quem vê, o polegar aparece na frente da mão ou do objeto; se está do lado oposto, fica atrás e não aparece. Exemplo: velha de três quartos voltada para a direita da imagem, braço esquerdo (o de trás) oferecendo uma maçã na palma. O lado esquerdo dela está longe de quem vê, então o polegar fica atrás da maçã; um polegar à frente da maçã é de mão direita.
- **Aperto de mão (polegar para cima, palma voltada para o meio do corpo do dono):** quem olha o braço por fora vê o **dorso**; quem olha por dentro vê a **palma**. No braço da frente (o mais próximo de quem vê) deve aparecer o dorso, com nós e sem linhas de palma; palma à vista nesse braço é lateralidade invertida. No braço de trás acontece o contrário.
- Em qualquer mão de lado, confirme com os recortes girado e espelhado (passo 3). A tabela abaixo guarda o resultado.

Comandos de apoio (leia o arquivo só depois de o comando terminar). Use um recorte de ao menos 100 px de lado, centrado na mão:

```bash
magick cena.png -crop 120x100+X+Y +repage -filter Lanczos -resize 700% mao.png
magick mao.png -rotate 90 mao-girada.png     # repita até os dedos apontarem para cima
magick mao-girada.png -flop mao-espelho.png  # teste do espelho
# ou, numa folha só com original, girado e espelhado, para abrir de uma vez:
magick mao.png \( +clone -rotate 90 \) \( +clone -flop \) +append folha-da-mao.png
```

Registre numa tabela cada mão que passou pelo procedimento. A coluna **Polegar esperado** é preenchida antes de abrir o recorte (passo 2) e a **Polegar visto** depois do passo 5; veredito “ok” com as duas iguais e sem ambiguidade no primeiro olhar.

| Cena | Personagem | Braço (e como soube) | Polegar esperado | Face | Dedos apontam | Polegar visto | Dígitos | Veredito |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

### Poses de risco

Pinça fina, mãos entrelaçadas e braços cruzados com as mãos à mostra costumam sair com polegar errado ou ausente. **Mão estendida e aberta (palma para cima, gesto de oferecer, de pedir ou de convidar) e mão que segura um objeto visto de lado são as que mais saem com o lado trocado**: o gerador desenha uma mão bonita e completa, mas direita num braço esquerdo. Prefira poses que mostrem a mão simples e sem ambiguidade (punho fechado numa alça ou num cabo; braço em volta do que se abraça; aperto de mão com o polegar para cima e o dorso à vista). Não esconda a mão que age: uma lata, um balde ou um bicho sem mão que os segure fica estranho. Também não esconda a mão parada para fugir do erro: braços para trás e mangas que terminam no pano deixam o personagem duro ou parecendo sem mão. Peça uma pose simples (braço solto, mão fechada numa dobra da saia, mão no peito) e confira o resultado. Quando a cena exigir uma dessas poses, escreva no prompt de qual braço sai a mão (direito ou esquerdo, e se é o da frente ou o de trás), a face visível da mão e o lado e a visibilidade do polegar, e confira o resultado com redobrada atenção. Nas cenas com braços cruzados, esconda as mãos sob os braços ou deixe só as pontas dos dedos à mostra.

## Roupas, objetos e cenário

Quem confere só imagem por imagem deixa passar a peça que muda de lugar de uma cena para outra.

1. **Ficha de roupas.** No `storyboard.md`, registre para cada peça fixa (colete, bolsos, botões, gola, laços, cinto, bolsa, bengala) onde ela fica no corpo e o que aparece em cada vista. Exemplo: o colete de Hansel tem dois bolsos de remendo na **frente**, na altura do quadril, um de cada lado da linha de botões; de costas, não aparecem bolsos nem botões; de perfil, aparece só o bolso da frente, encurtado junto à borda da frente.
2. **Vista do corpo.** Para cada personagem em cada cena, anote para onde o tronco está virado e confira se só aparecem os detalhes dessa vista. Bolso nas costas, achatado no flanco, em outra altura, de outro tamanho ou em número diferente é defeito.
3. **Conteúdo.** O que sai de um bolso (pedrinhas, pérolas, pano) só aparece onde o bolso aparece. De costas, mostre o volume pela lateral ou mude a pose.
4. **Cenário.** O lugar que se repete mantém móveis, degraus, portas e janelas. Registre-os na ficha e compare as cenas lado a lado.
5. **Prompt.** Em cada prompt, diga para cada personagem visível o que se vê na vista daquela cena (por exemplo, “de costas, sem bolsos visíveis”).

## Passadas por conjunto

Depois de aprovar cada imagem, e de novo no parecer, junte recortes lado a lado:

```bash
magick montage capa.png cena02.png cena03.png … -tile 4x -geometry 480x480+6+6 conjunto.png
```

- **Roupas:** o tronco de cada personagem em todas as cenas, comparado com a capa e com a ficha.
- **Mãos:** as mãos de cada personagem lado a lado, em busca de cópias e de lateralidades repetidas.
- **Rostos e proporções:** a mesma altura relativa, o mesmo cabelo, as mesmas cores.
- **Cenários:** o mesmo lugar em cenas diferentes.

## Corrigir

- A correção só vale se a imagem inteira ficar melhor. Compare a versão nova com a anterior no tamanho do leitor; se a troca for duvidosa, fique com a anterior e leve as duas à revisão final.
- O ChatGPT costuma devolver a mesma mão errada: mude a pose em vez de repetir o pedido, sem esconder a mão que precisa agir.
- No pedido, diga de qual braço sai a mão (“a mão ESQUERDA, o braço de trás”), a face visível (“o dorso, sem linhas de palma”) e o lado e a visibilidade do polegar (“o polegar fica atrás da maçã, escondido”). Peça uma mão “correta” sem dizer o lado é pedir o palpite do gerador.
- Um pedido de edição pode refazer a imagem inteira. Depois de qualquer edição, reinspecione a imagem toda, não só o trecho corrigido, e refaça o procedimento das mãos do zero na mão nova.
- Para peças de roupa, use ordem explícita (“sem bolsos nas costas do colete”) e diga o que o lugar deve mostrar.
- Atualize o prompt do arquivo `prompts/` para que ele reproduza a imagem aceita.
- Se o resto da imagem está bom, não aceite a resposta inteira do gerador: use a [composição local](#fundo-base-e-composição-local).

## Fundo base e composição local

Gerar uma cena de novo para corrigir um trecho ou igualar o cenário costuma trocar um problema por outro: o gerador redesenha rostos, mãos, roupas e móveis que já estavam certos. Quando o resto está bom, monte a correção por composição: cada pixel vem de uma versão conhecida e só a área escolhida muda.

### Fundo base do cenário

1. **Planeje no storyboard.** Lugar que aparece em duas ou mais cenas ganha um fundo base antes de gerar essas cenas, com prompt próprio em `prompts/` e arquivo em `originals/` (por exemplo, `quarto-base.png`). É referência interna e não é publicado.
2. **Crie o lugar vazio.** Gere-o sem personagens ou, se já houver uma cena aceita, peça para tirar dela só pessoas e animais, mantendo a câmera. Diga no prompt quantos móveis há, quais são iguais, onde fica cada um e que portas e passagens ficam livres.
3. **Revise-o como uma cena.** Conte os móveis e confira perspectiva, apoio no chão e passagens: todas as cenas herdam os erros dele.
4. **Gere as cenas sobre ele.** Anexe o fundo base como primeira imagem e escreva que o lugar é exatamente aquele, com a mesma câmera. As outras referências servem só para os personagens e o que cada um faz.
5. **Aplique a todas as cenas do lugar,** inclusive à que deu origem ao fundo: se a versão vazia mudou o alinhamento ou a perspectiva, a cena de origem passa a destoar. Compare todas lado a lado. Numa cena já aprovada, avise o responsável antes de mexer.

### Aproveitar só o trecho corrigido

Para pose, corda, mão, objeto ou outro detalhe:

1. Peça a correção anexando a imagem exata, sem usar outras imagens do chat, e diga o que muda e o que fica.
2. Compare a resposta com a anterior por uma imagem de diferença. Se o enquadramento deslocou ou mudou de escala, o trecho não encaixa.
3. Recorte da nova só a área corrigida, com máscara de borda suave, e cole sobre a anterior. Termine a máscara em contornos do desenho ou em áreas lisas e procure sobras da versão antiga, como uma barra de vestido duplicada ou um pedaço de corda solto.

### Trocar só o fundo

Quando as figuras e a ação estão boas e o cenário não bate com o fundo base:

1. Recorte as figuras pelo contorno real, por segmentação. Um polígono à mão deixa restos do cenário antigo em volta de cabelos e pelos.
2. Antes de juntar ao fundo, confira o recorte sobre uma cor chapada, como magenta, em especial cachos, pelos e frestas entre braços e corpos.
3. Mantenha da cena o que apoia as figuras no chão (pés, patas e sombras) e faça em degradê a passagem onde o piso ou o tapete se encontram.
4. Isso só serve quando o fundo base e a cena têm a mesma câmera, a mesma luz e a mesma escala. Se não têm, gere a cena de novo sobre o fundo base.

### Conferir e registrar

- Verifique que as dimensões são as mesmas e que nenhum pixel mudou fora da máscara. Isso só prova o limite da edição: veja a imagem inteira no tamanho do leitor, amplie contornos e emendas e refaça a revisão de mãos, anatomia e continuidade.
- Guarde a versão anterior, anote o retoque no prompt da cena (`## Correção aplicada`) e na revisão de arte do `storyboard.md` e só então reimporte.

## Exemplos reais

Casos de *João e Maria* que passaram numa revisão em que só se contaram dedos e se examinou cada imagem isolada:

- Cena 05 (a casa de doces): a mão que puxa o bolo tinha o formato de mão esquerda, num braço que saía do ombro da frente (o direito). O dono do braço foi deduzido da mão, e não do tronco.
- Cena 07 (o forno): a mão de cima de Gretel tinha cinco dígitos, mas nenhum era um polegar reconhecível, e as duas mãos tinham a mesma configuração.
- Cena 02 (sem pão em casa): as mãos da madrasta, de braços cruzados, tinham quatro dedos paralelos e nenhum polegar visível.
- Cenas 02, 03, 05 e 08: os bolsos do colete de Hansel apareciam nas costas, no flanco ou achatados, e só se notou ao comparar as cenas.

Casos de *Branca de Neve* que passaram na revisão da IA, com a mão registrada como correta, e que o responsável apontou ao ver a imagem:

- Cena 08 (o príncipe): mão estendida, palma para cima, no braço esquerdo (o da frente, de perfil voltado para a esquerda da imagem). Girada com os dedos para cima, a palma à vista tinha o polegar à direita: mão direita. O dígito curto e grosso junto ao pulso lia-se como polegar à primeira vista, e havia outro dígito grosso na ponta oposta do leque.
- Cena 07 (a velha com a maçã): mão no braço esquerdo (o de trás, com a velha de três quartos voltada para a direita), com o polegar à frente da maçã, do lado do braço direito. Nesse braço o polegar fica atrás da maçã.
- Nos dois casos o desenho era caprichado e a mão tinha cinco dígitos. Só a previsão escrita antes e os recortes girado e espelhado, abertos como imagem, mostram o erro. A correção mudou a pose: na cena 07, o polegar atrás da maçã; na cena 08, o aperto de mão com o dorso à vista.
