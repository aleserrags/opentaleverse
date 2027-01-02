# A Cigarra e a Formiga · storyboard e continuidade

Adaptação A1 em inglês americano para crianças de 4 a 7 anos, a partir de [*La Cigale et la Fourmi*, de La Fontaine](https://fr.wikisource.org/wiki/Fables_de_La_Fontaine/%C3%A9dition_1874/La_Cigale_et_la_Fourmi), que vem da fábula atribuída a Esopo. A cigarra passa o verão cantando enquanto a formiga junta comida; no inverno, a cigarra pede ajuda, ouve “agora dance” e fica sem a comida.

Decisões do responsável e da adaptação:

- A formiga nega a comida, como no original. A última cena, acrescentada, mostra a cigarra entendendo o erro, sem sofrimento: ela decide cantar e trabalhar no próximo verão. A moral sobre o tempo de trabalhar e o de brincar vem de [*The Æsop for Children*](https://www.gutenberg.org/ebooks/19994).
- O título em inglês usa `cicada`, como o inseto de La Fontaine e da tradição grega, e não `grasshopper` (gafanhoto). A criança aprende a palavra certa para “cigarra”.
- O pedido de empréstimo com juros da cigarra vira um pedido de comida.

Foco de leitura: `summer`, `fall`, `winter`; `hot` e `cold`; `sing` e `work`; `I can't`; `What did you do?`.

Gere uma imagem por pedido, no Google Flow. Use apenas versões revisadas como referência. Os textos alternativos ficam em `images.json`.

| Ordem e prompt | O que a criança pode inferir pela imagem | Referências |
| --- | --- | --- |
| [00 · Árvore e portinha](prompts/00-tree-base.md) | Referência interna do lugar. | Nenhuma |
| [01 · Capa](prompts/01-cover.md) | Uma canta, a outra trabalha. | `tree-base.png` |
| [02 · Uma canção de verão](prompts/02-a-summer-song.md) | Calor: a cigarra canta no galho, a formiga carrega uma semente. | `tree-base.png`, `cover.png` |
| [03 · Venha cantar!](prompts/03-come-and-sing.md) | A cigarra convida e a formiga recusa. | `tree-base.png`, `a-summer-song.png` |
| [04 · As folhas caem](prompts/04-the-leaves-fall.md) | A despensa enche e a cigarra dança. | `tree-base.png`, `come-and-sing.png` |
| [05 · Um inverno frio](prompts/05-a-cold-winter.md) | Frio e fome. | `tree-base.png`, `a-summer-song.png` |
| [06 · Na porta](prompts/06-at-the-door.md) | A cigarra pede e a formiga nega. | `a-cold-winter.png`, `the-leaves-fall.png` |
| [07 · No próximo verão](prompts/07-next-summer.md) | A cigarra olha o broto e faz um plano. | `a-cold-winter.png`, `a-summer-song.png` |

**Direção de arte:** a árvore vista da altura dos insetos, sempre com a porta à esquerda e o galho baixo à direita. Verão em dourado, verde e azul; outono em laranja e ferrugem; inverno em azul-cobalto e violeta, com a janela âmbar.

**Ficha visual:**

- **Cigarra:** em pé, um pouco mais alta que a formiga; corpo verde-oliva, barriga creme, olhos grandes e afastados, duas antenas curtas, duas asas transparentes, dois braços e duas pernas. Violão cor de mel com correia vermelha. No inverno, cachecol vermelho.
- **Formiga:** em pé; corpo vermelho-terroso, antenas longas, dois braços e duas pernas, sem asas, avental azul com um bolso. Carrega sementes douradas do tamanho da cabeça e, na cena 2, uma cesta.
- **Lugar:** tronco largo e retorcido, porta arqueada de madeira com maçaneta de latão e janela redonda à direita dela, galho baixo para a direita, caminho de terra claro e três pedrinhas cinzas.

**Narração:** Kokoro `af_heart`, inglês americano, 33 frases. Conferir por escuta: `cicada`, `ant's`, `can't`, `Can I have` e `fall`.

## Revisão de arte

Cada imagem foi examinada inteira, em tamanho original, e a sequência foi conferida no leitor. Três saíram do Flow com defeito e foram corrigidas pela edição da própria imagem: a cigarra da capa parecia um sapo; a da cena 2 tinha três braços; a da cena 4, quatro. Nas próximas gerações, vale contar os braços dela. Os originais, as versões anteriores (`-v1`) e os downloads (`-flow.jpg`) ficam em `originals/`, fora do Git.
