# A Bela Adormecida · storyboard e continuidade

Adaptação A1 em inglês americano para crianças de 4 a 8 anos, de [*Dornröschen*, dos Irmãos Grimm, edição de 1857](https://de.wikisource.org/wiki/Dornr%C3%B6schen_(1857)). Um rei e uma rainha têm uma filha e convidam doze das treze fadas; a que ficou de fora amaldiçoa a menina, outra troca a morte por um sono de cem anos, o rei manda queimar os fusos, a princesa encontra uma velha fiando numa torre, fura o dedo e o castelo adormece; uma cerca de espinhos o esconde até os espinhos virarem flores para um príncipe, que a beija, e os dois se casam. A premissa, o feitiço, os cem anos, o beijo e o final feliz foram preservados.

Ajustes de adaptação: a princesa se chama Rose (Rosa), do nome Dornröschen, e completa **18 anos** em vez de 15, para que seja adulta no beijo e no casamento, como em *O Príncipe Sapo*; o sapo que anuncia o nascimento sai; os príncipes que ficam presos nos espinhos apenas não conseguem passar, sem morrer; o puxão de cabelo e o tapa do cozinheiro saem; os pratos de ouro e a contagem das fadas ficam, pelos números.

Foco de leitura: `sleep`, `asleep` e `wake up`; `twelve`, `thirteen`, `eighteenth` e `a hundred years`; `will` para o que vai acontecer; `The … sleeps` repetido no castelo adormecido.

Gere uma imagem por pedido, no Google Flow. Use apenas versões revisadas como referência. Os textos alternativos ficam em `images.json`.

| Ordem e prompt | O que a criança pode inferir pela imagem | Referências |
| --- | --- | --- |
| [00 · Salão](prompts/00-castle-hall-base.md) | Referência interna das cenas 02, 03 e 07. | Nenhuma |
| [00 · Quarto da torre](prompts/00-tower-room-base.md) | Referência interna da capa e das cenas 05 e 10. | Nenhuma |
| [00 · Castelo por fora](prompts/00-castle-outside-base.md) | Referência interna das cenas 04, 08, 09 e 11. | Nenhuma |
| [01 · Capa](prompts/01-cover.md) | Uma moça dorme cercada de rosas. | `tower-base.png` |
| [02 · Nasce uma menina](prompts/02-a-baby-girl.md) | Uma festa: fadas dão presentes a uma bebê. | `hall-base.png`, `cover.png` |
| [03 · A fada zangada](prompts/03-the-angry-fairy.md) | Uma fada brava entra e outra protege o berço. | `hall-base.png`, `a-baby-girl.png` |
| [04 · Nada de fusos](prompts/04-no-more-spindles.md) | O rei manda queimar as rocas. | `castle-base.png`, `a-baby-girl.png` |
| [05 · A portinha](prompts/05-the-little-door.md) | Rosa, curiosa, descobre a velha fiando. | `tower-base.png`, `cover.png` |
| [06 · Ai!](prompts/06-ouch.md) | O dedo toca a ponta do fuso, na mesma sala e roca da cena anterior. | `the-little-door.png` |
| [07 · O castelo adormecido](prompts/07-the-sleeping-castle.md) | Todos dormem e o fogo se apaga. | `hall-base.png`, `a-baby-girl.png` |
| [08 · Cem anos](prompts/08-a-hundred-years.md) | Os espinhos escondem o castelo e um príncipe não passa. | `castle-base.png` |
| [09 · Flores!](prompts/09-thorns-into-roses.md) | Os espinhos viram rosas e abrem caminho. | `a-hundred-years.png`, `castle-base.png` |
| [10 · Acorde!](prompts/10-wake-up.md) | Rosa desperta e o príncipe está à porta. | `tower-base.png`, `the-little-door.png`, `thorns-into-roses.png` |
| [11 · O casamento](prompts/11-the-wedding.md) | Festa e final feliz no castelo florido. | `castle-base.png`, `cover.png`, `a-baby-girl.png`, `thorns-into-roses.png` |

**Direção de arte:** aquarela, guache fosco e lápis de cor sobre papel quente, contorno suave em lápis marrom-escuro. Pedra cor de mel, rosa antigo, verde-folha e azul-céu. O castelo adormecido esfria para um azul-lilás; as flores trazem a luz da manhã de volta.

**Ficha visual:**

- **Rose:** adulta jovem, pele morena, cabelo castanho-escuro cacheado até a cintura, uma rosinha acima da orelha, vestido rosa antigo de mangas compridas com punho creme, faixa creme, sapatos marrons. Bebê: manta creme com barra rosa. No casamento: vestido marfim e coroa de rosinhas.
- **Rei:** uns 50 anos, barba e cabelo curtos grisalhos, coroa de ouro com pedra azul, túnica verde-folha com gola de pele.
- **Rainha:** uns 40 anos, cabelo preto em trança presa, coroa fina de três pontas, vestido azul-céu.
- **Fada boa:** ruiva de cachos curtos, sardas, vestido amarelo-manteiga, varinha com estrela. **Outras fadas:** verde-menta, pêssego e lilás. **Fada zangada:** idosa, alta e magra, coque grisalho, vestido roxo de gola pontuda, varinha de galho.
- **Velha fiandeira:** baixinha, lenço mostarda, xale cinza, vestido marrom e avental creme. Sem asas, é outra pessoa que não a fada.
- **Cozinheiro:** bigode castanho, touca e avental brancos, camisa ferrugem, colher de pau. **Cachorro:** branco com manchas caramelo, orelhas compridas.
- **Príncipe:** uns 22 anos, pele oliva, cabelo preto curto ondulado, casaco azul-petróleo até o joelho, botas marrons, sem espada. O príncipe de capa vermelha da cena 08 é outro, um dos que não conseguiram passar.

**Cenários:**

- **Salão:** porta dupla em arco à esquerda, lareira ao centro entre duas janelas, dois tronos à direita sobre degraus, estandartes rosa.
- **Quarto da torre:** sala redonda de pedra, portinha à esquerda com escada, roca e banquinho ao centro, janela em arco e cama com coberta rosa à direita.
- **Castelo:** pedra cor de mel, três torres de telhado azul (a mais alta à esquerda), portão em arco ao centro e caminho de terra.

**Narração:** Kokoro `af_heart`, inglês americano, 57 frases. `live` recebeu a pronúncia fixa /lɪv/ (o clipe isolado saía /laɪv/). Conferir por escuta: `lies down`, `Rose's`, `spindle(s)`, `eighteenth`, `roofs` e `Ouch`.

## Revisão de arte

Cada imagem foi examinada inteira, em tamanho original, e a sequência foi conferida no leitor. O livro foi aprovado na revisão do responsável. Os originais, as versões anteriores (`-v1`, `-v2`) e os downloads (`-flow.jpg`) ficam em `originals/`, fora do Git.

| Imagem | Ajustes |
| --- | --- |
| Capa, 02, 03, 04, 05, 09, 11 | Aceitas na primeira geração. |
| 06 · `ouch` | Na primeira versão o dedo não tocava o fuso. O close seguinte, apontado pelo responsável, mudou a roca (fuso enorme e solto à frente da roda) e a sala. A versão atual parte da própria cena 05, muda só Rosa e a velhinha, aproxima por recorte e tem a ponta do dedo retocada. |
| 07 · `the-sleeping-castle` | O fogo continuava aceso, contra o texto: editada só a lareira. |
| 08 · `a-hundred-years` | O viajante parecia um menino de mochila: editado para um príncipe adulto. A frase passou a `Soon, we can only see the roofs`, como na imagem. |
| 10 · `wake-up` | O primeiro pedido (príncipe ajoelhado ao lado da cama) foi recusado pelo Flow por política de fornecedores de conteúdo terceirizados; a composição mudou para Rosa se espreguiçando e o príncipe à porta. Depois, os olhos fechados foram abertos por edição. |

**Pontos apresentados na revisão e mantidos:**

- A cena 10 mostra o instante depois do beijo, que só aparece no texto.
- A festa das cenas 02 e 03 mostra quatro fadas convidadas, e o texto fala em doze: uma criança que conte vai notar.
- O vestido rosa lembra a cor usada na versão da Disney; rosto, cabelo, pele e traje são próprios.
