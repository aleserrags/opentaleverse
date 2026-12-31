# Direção de arte

Planeje a capa e as páginas como uma sequência. Na estante, a criança deve reconhecer o livro em miniatura. Ao folhear, deve conseguir acompanhar a ação, perceber o que os personagens sentem e reconhecer os lugares a que voltam.

## Identidade da coleção

Use guache fosco, textura de aquarela e lápis de cor sobre papel de grão fino. O traço suave, as formas arredondadas, as silhuetas claras, as cores vivas e a luz quente dão unidade à coleção. A paleta e a composição acompanham cada história, sem tons pálidos ou desbotados, inclusive em cenas de noite e inverno.

O parágrafo **Art direction** do [exemplo completo](#exemplo-de-bloco-completo-para-uma-cena) é o texto comum para **cada prompt enviado**, inclusive referências e correções. Copie-o por extenso ao montar os pedidos.

## Identidade de cada livro

Registre uma ficha curta no [storyboard](criar-conto-com-ia.md#2-planejar-o-livro). Escolha detalhes que possam ser reconhecidos e mantidos ao longo da história:

- **Atmosfera e paleta.** Dê ao livro uma combinação própria de cores, materiais e luz. Planeje como ela evolui. Em uma aventura de inverno, por exemplo, a luz azul refletida na neve pode dar lugar ao âmbar de uma cozinha iluminada por velas.
- **Personagens.** Defina silhueta, idade aparente, escala relativa, traços, cabelo ou pelagem, roupa e acessórios marcantes. Diga onde ficam detalhes como bolsos e laços e quando mudam. Mostre apenas o que a orientação do corpo permite ver.
- **Objetos.** Registre o formato, o tamanho em relação ao personagem e as mudanças importantes: de quem é a chave, quando cai, quando afunda e quem a recupera.
- **Lugares.** Descreva a disposição do espaço e alguns elementos fáceis de reconhecer. Para dar vida ao cenário, escolha detalhes ligados ao enredo: farinha na mesa de um padeiro, marcas de enchente num pilar, uma bota secando perto do fogo.

Use primeiro plano, plano intermediário e fundo para conduzir o olhar. Reserve o maior contraste para a ação; suavize o que está longe. Uma vista ampla pode revelar a paisagem. Num momento íntimo, uma expressão, um gesto e um detalhe familiar do lugar podem bastar.

## Ritmo e continuidade

A primeira cena apresenta o protagonista, o lugar e a situação de partida. A última ilustração mostra o conflito central resolvido e como ficou o protagonista. Se a última página reunir vários momentos, ilustre o que encerra o conflito, não uma consequência secundária. Se clímax e desfecho dividirem a página, ilustre o desfecho ou dê a ele uma página própria.

Para cada cena, escolha **um instante**. Traduza a emoção em sinais observáveis: para susto, olhos abertos e recuo; para tristeza, ombros baixos e olhar caído. Varie a distância, a altura da câmera e a posição dos personagens conforme o que a criança precisa descobrir. Se duas páginas consecutivas parecem iguais, identifique o que a repetição ajuda a contar.

### Quando um lugar reaparece

| Estratégia | Quando usar | O que preservar |
| --- | --- | --- |
| **Cenário de referência** (padrão) | A primeira cena aceita ou uma vista vazia já apresenta bem o espaço. | Anexe a referência e indique arquitetura, materiais e posições relativas. Varie o plano e o ângulo conforme a ação. |
| **Fundo fixo** | Comparar estados é parte da história, como ver a água subir em uma jarra. | Anexe a base e mantenha câmera, escala e alinhamento. Nomeie o que deve mudar. |
| **Vista complementar** | Um novo ângulo revela uma parte importante de um lugar complexo. | Derive a vista da referência aceita. Confira as relações espaciais antes de reutilizá-la. |

Descreva a geografia do lugar a partir de marcos físicos. “A lareira fica na parede oposta à porta e a mesa sob a janela” continua útil quando a câmera se vira. Um objeto pode sair do quadro ou aparecer do outro lado da imagem sem ter mudado de lugar. Evite espelhar o ambiente inteiro.

Por exemplo, perto de um poço, um plano aberto apresenta a árvore, o caminho e o castelo. Uma vista elevada mostra o respingo. Aproxime a câmera para a promessa e acompanhe a fuga da altura do sapo, com o caminho levando ao castelo. O final pode retomar o plano inicial e mostrar o que mudou.

### Poses e interação

- Separe as silhuetas onde for importante distinguir os membros. Em abraços e outras sobreposições, descreva quem envolve quem e onde cada braço se apoia.
- Especifique a anatomia da espécie e da versão do personagem. Por exemplo, uma ave tem duas asas e duas pernas; um quadrúpede tem dois pares de patas. Se uma pata dianteira acena, ela deixa de apoiar o corpo.
- Descreva o gesto pelo lado do personagem. Quando a lateralidade importar, indique braço, face da mão visível e posição do polegar. Mostre como a mão segura o objeto e dê uma posição natural à mão livre. Permita oclusões naturais, sem esconder membros para evitar erros.

## Como montar cada prompt

Cada arquivo em `prompts/` contém um cabeçalho de produção (ID, anexos em ordem, destino relativo em `originals/`) e **um único bloco pronto para enviar**. Escreva no bloco todas as instruções necessárias. Um gerador que receba apenas esse texto e os anexos deve conseguir executar o pedido. Dispense histórico de conversa, instruções iniciais, caminhos pessoais e referências como “igual à página anterior”.

1. Selecione um dos modelos abaixo e preencha os campos entre colchetes. Ao [estilo comum](#identidade-da-coleção), acrescente paleta, luz e materiais deste livro.
2. Identifique cada anexo por número e função. Especifique o que copiar de cada referência e o que deve variar. Use apenas as versões aceitas para orientar outras imagens. Numa correção, anexe também o próprio PNG a corrigir.
3. Descreva os personagens presentes, a disposição do lugar, o instante, a emoção, a pose e os cuidados anatômicos relevantes. Elimine instruções que não se apliquem.
4. Peça um PNG estático, com proporção, dimensões e nome do arquivo. Use os valores de `images.json` para imagens publicadas. Referências iniciais: **capa vertical 4:5, 800 × 1000 px**; **cena ou cenário horizontal 4:3, 1152 × 864 px**. Resoluções maiores na mesma proporção são bem-vindas. Preserve margem para rostos, gestos e objetos importantes.

### Modelos de pedido

Use estas aberturas para definir a tarefa. Complete o bloco com os itens acima antes de enviar.

**Capa**

```text
Illustrate the cover of [story]. Show [protagonist and visual clue to the
central conflict] in [setting]. Make [distinctive feature] recognizable
at thumbnail size. Keep the composition clear and inviting, with no title
or book mockup. [Art direction, references and design details.]
Output one portrait 4:5 PNG, at least [width × height] pixels, named cover.png.
```

**Cena**

```text
Illustrate the moment when [action]. [Art direction and book palette.]
Image 1 establishes [place and spatial landmarks]. Image 2 establishes
[character design and relative size]. Show [visible details] from
[camera position]. [Character] feels [emotion]: [gaze, expression,
body posture and gesture]. [Object state and what has changed.]
Output one landscape 4:3 PNG, at least [width × height] pixels, named [id].png.
```

**Referência de cenário**

```text
Paint an empty view of [place] from [viewpoint]. [Art direction and palette.]
Establish [landmarks, their spatial relationships, materials and scale].
Keep [passage or area for the action] clear. [For a complementary view,
specify the camera change and what stays in place from Image 1.]
No people or animals. Output one landscape 4:3 PNG, at least
[width × height] pixels, named [place]-base.png.
```

**Referência de personagem** (quando a capa ou uma cena não bastar)

```text
Show one full-body view of [character] in [natural pose and orientation],
against a quiet background. [Art direction and book palette.]
Establish [proportions, face, hair or fur, anatomy, clothing, accessories
and their placement]. Keep the silhouette clear. Output one [orientation
and ratio] PNG, at least [width × height] pixels, named [character]-reference.png.
```

**Correção**

```text
Edit only the attached Image 1, [filename]. Keep the original framing,
lighting, style, setting and all unaffected characters and objects.
[Art direction and palette to preserve.] Change only [specific area]:
[describe the desired visible result and how it connects to the rest
of the scene]. [Role of any additional reference.] Return one PNG with
the original [ratio] and [width × height] pixels, named [filename].
```

### Exemplo de bloco completo para uma cena

Anexos: `bridge-base.png` (lugar), `cover.png` (personagem e chave). Destino: `originals/lost-key.png`.

```text
Illustrate the instant just after a small brass key falls into a stream.

Art direction: Original children's picture-book illustration with matte
gouache, watercolor texture and delicate colored-pencil details on
fine-grained paper. Use rounded forms, soft dark-brown pencil outlines
and clear silhouettes. Give any characters expressive faces and natural
poses. Use rich, saturated colors with dense pigment covering the whole
surface, luminous warm light, colored shadows and clear contrast. Night
and winter scenes may be cool but stay deep and saturated. Never pale,
pastel, faded, sepia or washed-out. Give the setting depth through
overlapping shapes, varied textures and a few carefully observed details.
Keep the focal point easy to read on a phone. Use original designs and a
traditional hand-painted finish. No photorealism, 3D rendering, text,
lettering, logos, watermarks, signatures or borders.

Image 1 establishes the old oak footbridge, its low wooden rail and the
willow rooted beside the far end. Move closer and look diagonally down
from above the stream. Keep the willow at the same end of the bridge.
Frame the water with a few willow leaves. Use cool jade water, weathered
gray wood and late afternoon light.

Use Image 2 for the girl and the key only. The girl has short black
curls, a mustard-yellow coat with two brown buttons down the front and
red boots. She stands safely on the bridge, startled, eyes wide and
eyebrows raised, looking down at the key. Her left hand grips the rail
and her empty right hand rests against her chest. Keep her two arms
clearly separate and naturally attached. The rail partly covers her legs.

Show one brass key beneath the clear water, bright against a dark flat
stone. A small ring of ripples marks where it fell. Keep both her face
and the key easy to see. Output one landscape 4:3 static PNG, at least
1152 × 864 pixels, named lost-key.png.
```

Gere uma imagem por pedido, seguindo as [dependências e a numeração](conteudo.md#ilustrações). Faça a [revisão de arte](revisao-de-arte.md) antes de importar ou reutilizar o resultado.
