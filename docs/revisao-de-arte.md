# Revisão de arte

Este roteiro vale para toda capa e cena gerada pela IA, antes de importar a imagem ou de usá-la como referência, e é o que a skill `revisao-editorial` repete no parecer. As regras curtas estão em [`AGENTS.md`](../AGENTS.md#revisão-editorial-e-publicação); aqui estão o procedimento e os modelos de tabela.

## Princípios

1. **Descreva antes de julgar.** Escreva o que vê (quantos dígitos, de que lado está o polegar, onde está o bolso) e só depois conclua. “Conferido” ou “ok” sem observação concreta não vale.
2. **Não absolva a imagem.** Descubra o dono do braço e a orientação do corpo por pistas independentes da mão (ombro, botões, bolsos, rosto) antes de olhar a mão. Nunca escolha a leitura do corpo que faz a mão “dar certo”.
3. **Contar não basta.** Uma mão esquerda no braço direito tem cinco dedos e continua errada; cinco dígitos longos em leque, sem polegar reconhecível, também são defeito.
4. **Indecidível é defeito.** Se, depois do procedimento, não houver um veredito claro, corrija a imagem: mude a pose ou esconda a mão atrás de um objeto.
5. **Revise por imagem e por conjunto.** Depois de cada imagem, faça as [passadas por conjunto](#passadas-por-conjunto). Uma imagem refeita volta ao início do procedimento.

## Mãos

Faça isto para cada mão visível, em zoom (recorte de ao menos 100 px de lado, ampliado 400% ou mais).

1. **Dono do braço.** Siga o braço até o ombro e use a orientação do tronco, não a posição da mão.
   - De frente para quem vê, o braço à esquerda da imagem é o direito; de costas, é o esquerdo.
   - De perfil voltado para a direita da imagem, o braço da frente (o mais próximo de quem vê) é o direito; voltado para a esquerda, é o esquerdo.
   - Em três quartos, a frente do corpo é onde estão os botões, os bolsos, o rosto e os laços; o braço mais próximo de quem vê é o do lado que aparece mais. Um braço que pende junto à borda de trás do tronco é o de trás, mesmo que a mão fique na frente da imagem.
2. **Face visível.** *Dorso:* nós dos dedos, pele lisa, sem almofadas nem linhas, unhas só nas pontas dobradas. *Palma:* almofadas, linhas e dedos que se curvam para quem vê.
3. **Direção.** Gire o recorte até a direção do pulso para os nós dos dedos apontar para cima.
4. **Lado do polegar.** Com os dedos para cima e o dorso à vista, a mão direita tem o polegar à esquerda e a mão esquerda o tem à direita; com a palma à vista, o contrário.
5. **Teste do espelho.** Espelhe o recorte. Se só a versão espelhada obedece ao passo 4 para aquele braço, a mão está invertida.
6. **Polegar.** Ele precisa existir e ser reconhecível: nasce mais perto do pulso que os outros dedos, é mais curto e mais grosso que o indicador e abre num ângulo próprio. Quatro dedos paralelos de tamanho parecido (“luva”) ou cinco dedos longos em leque são defeito. Polegar escondido só vale se um objeto ou outro membro o cobre sem dúvida (a mão agarra uma barra e o polegar passa por trás dela; a mão está atrás do corpo ou da cortina). Mãos que apenas repousam, sobre o ombro, o braço ou o colo, mostram o polegar.
7. **Dedos.** Conte quatro dedos mais o polegar, com comprimentos coerentes (mindinho o mais curto, médio o mais longo) e ligados à palma.
8. **Pares.** As duas mãos de um personagem devem ser espelhadas, não cópias. Gire uma delas: se coincide com a outra sem espelhar, têm a mesma lateralidade e uma está errada.

Comandos de apoio (leia o recorte só depois de o comando terminar):

```bash
magick cena.png -crop 120x100+X+Y +repage -filter Lanczos -resize 700% mao.png
magick mao.png -rotate 90 mao-girada.png     # repita até os dedos apontarem para cima
magick mao-girada.png -flop mao-espelho.png  # teste do espelho
```

Registre cada mão numa tabela e só aceite a imagem com todas as linhas resolvidas:

| Cena | Personagem | Braço (e como soube) | Face | Dedos apontam | Polegar | Dígitos | Veredito |
| --- | --- | --- | --- | --- | --- | --- | --- |

### Poses de risco

Pinça fina, mãos entrelaçadas, braços cruzados com as mãos à mostra, mãos agarrando uma manga ou segurando um objeto com o polegar fora de vista costumam sair com polegar errado ou ausente. Prefira poses que dispensem a mão (escondida atrás de um objeto) ou que a mostrem aberta e simples. Quando a cena exigir uma dessas poses, escreva no prompt a face visível da mão e o lado e a visibilidade do polegar, e confira o resultado com redobrada atenção. Nas cenas com braços cruzados, esconda as mãos sob os braços ou deixe só as pontas dos dedos à mostra.

## Roupas e objetos

Quem confere só imagem por imagem deixa passar a peça que muda de lugar de uma cena para outra.

1. **Ficha de roupas.** No `storyboard.md`, registre para cada peça fixa (colete, bolsos, botões, gola, laços, cinto, bolsa, bengala) onde ela fica no corpo e o que aparece em cada vista. Exemplo: o colete de Hansel tem dois bolsos de remendo na **frente**, na altura do quadril, um de cada lado da linha de botões; de costas, não aparecem bolsos nem botões; de perfil, aparece só o bolso da frente, encurtado junto à borda da frente.
2. **Vista do corpo.** Para cada personagem em cada cena, anote para onde o tronco está virado e confira se só aparecem os detalhes dessa vista. Bolso nas costas, achatado no flanco, em outra altura, de outro tamanho ou em número diferente é defeito.
3. **Conteúdo.** O que sai de um bolso (pedrinhas, pérolas, pano) só aparece onde o bolso aparece. De costas, mostre o volume pela lateral ou mude a pose.
4. **Prompt.** Em cada prompt, diga para cada personagem visível o que se vê na vista daquela cena (por exemplo, “de costas, sem bolsos visíveis”).

## Passadas por conjunto

Depois de aprovar cada imagem, e de novo no parecer, junte recortes lado a lado:

```bash
magick montage capa.png cena02.png cena03.png … -tile 4x -geometry 480x480+6+6 conjunto.png
```

- **Roupas:** o tronco de cada personagem em todas as cenas, comparado com a capa e com a ficha.
- **Mãos:** as mãos de cada personagem lado a lado, em busca de cópias e de lateralidades repetidas.
- **Rostos e proporções:** a mesma altura relativa, o mesmo cabelo, as mesmas cores.

## Corrigir

- O ChatGPT costuma devolver a mesma mão errada: mude a pose (esconda a mão, mostre o polegar) em vez de repetir o pedido.
- Um pedido de edição pode refazer a imagem inteira. Depois de qualquer edição, reinspecione a imagem toda, não só o trecho corrigido.
- Para peças de roupa, use ordem explícita (“sem bolsos nas costas do colete”) e diga o que o lugar deve mostrar.
- Atualize o prompt do arquivo `prompts/` para que ele reproduza a imagem aceita.

## Exemplos reais

Casos de *João e Maria* que passaram numa revisão em que só se contaram dedos e se examinou cada imagem isolada:

- Cena 05 (a casa de doces): a mão que puxa o bolo tinha o formato de mão esquerda, num braço que saía do ombro da frente (o direito). O dono do braço foi deduzido da mão, e não do tronco.
- Cena 07 (o forno): a mão de cima de Gretel tinha cinco dígitos, mas nenhum era um polegar reconhecível, e as duas mãos tinham a mesma configuração.
- Cena 02 (sem pão em casa): as mãos da madrasta, de braços cruzados, tinham quatro dedos paralelos e nenhum polegar visível.
- Cenas 02, 03, 05 e 08: os bolsos do colete de Hansel apareciam nas costas, no flanco ou achatados, e só se notou ao comparar as cenas.
