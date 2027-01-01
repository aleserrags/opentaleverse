# Estante e leitor

Priorize a leitura em celular e tablet. Mantenha a hierarquia visual, o contraste e a tipografia confortáveis nos temas **Sistema**, **Claro** e **Escuro**.

## Escolher um livro

- Mostre os livros lado a lado em uma estante compacta: capa, título em inglês, tradução e selo de nível. Exiba cinco fileiras por lote, calculadas pelo número de colunas. Enquanto houver mais livros, mostre **Mostrar mais livros**, contador e progresso.
- Pesquise localmente por título e descrição, ignorando acentos e maiúsculas. O filtro aceita os seis níveis de A1 a C2 e mostra os existentes no catálogo quando há mais de um. A busca e o filtro consideram todo o acervo e reiniciam a exibição no primeiro lote. Preserve `?q=` e `nivel` no endereço.
- Carregue as capas próximas à área visível. Ao abrir um livro, registre a seleção, a posição e o tamanho do lote na entrada atual do histórico para restaurar a estante ao voltar.
- O rodapé leva a **Todas as histórias** (`/historias/`), índice alfabético com títulos, traduções, níveis e links. A seta revela a sinopse em `<details>`. O índice deve funcionar sem JavaScript e sem baixar as capas.

## Ler uma cena

No topo ficam o nome em inglês e o selo de nível. Cada página apresenta a ilustração, o título da cena e o texto corrido, nessa ordem. Preserve a seleção do texto, os espaços, a pontuação e as contrações.

Mantenha a página em `?pagina=N`, omitindo o parâmetro na primeira. Ao virar a página, substitua a entrada atual do histórico. O botão Voltar do navegador deve sair do livro.

- **Dica inicial:** mostre “Toque numa palavra para traduzir” ou “Clique…” com mouse. Aponte para a primeira palavra ou expressão e destaque só esse trecho. O balão ocupa o lugar da nota de ajuda sem deslocar o texto. Aparece uma vez por abertura do livro e some ao fechar, consultar uma palavra, ouvir a página ou virar a página. Não persista essa escolha.
- **Títulos:** ao tocar no nome do livro ou no título da cena, mostre a tradução e ofereça **Ouvir título** quando disponível. Um título sem tradução nem áudio pode aparecer como texto simples.
- **Vocabulário:** ao tocar em uma palavra ou expressão, mostre o significado daquela ocorrência e **Ouvir trecho**. Em **Frase inteira**, mostre o original completo, a tradução abaixo e **Ouvir frase**. Ofereça copiar o texto em inglês nos balões de título, trecho e frase. Abrir a ajuda preserva a disposição do texto; fechá-la preserva o ponto de leitura.
- **Traduzir página** (**Traduzir** em telas pequenas): mostre a tradução de cada título de cena e frase abaixo do respectivo original. Durante a narração, destaque o par de frases em reprodução.
- **Áudio:** carregue e toque somente por ação do leitor. **Ouvir página** narra as frases; os títulos têm seus próprios controles. Preserve a leitura se faltar uma imagem ou áudio. Veja a [distribuição das mídias](conteudo.md#decisões-de-arquitetura).
- **Devagar:** nos balões de palavras, expressões, frases e títulos, ofereça **Ouvir** (1×) e **Devagar** (0,60×) nos navegadores que mantêm o tom da voz. Só **Devagar** pula os primeiros 250 ms de silêncio do clipe ou da frase. Use o mesmo MP3 e preserve a marca final da frase. A narração da página sempre toca em velocidade normal, sem esse avanço.

## Acessibilidade e privacidade

Use WCAG 2.2 AA como referência. Marque os idiomas, forneça texto alternativo, foco visível, controles de áudio e navegação por teclado e leitor de tela. No vocabulário, use setas, Enter e Esc, sem criar uma parada de Tab por palavra.

Teste em celular, tablet e desktop, incluindo frases em várias linhas, ajuda aberta, troca de tema, retorno à estante e falhas de mídia. Preserve o teste de estante com 300 livros.

O leitor dispensa contas, publicidade, rastreamento, câmera e microfone. Mantenha [`/privacidade/`](../apps/web/src/Privacy.vue) fiel ao que o aparelho guarda, ao que um contato por e-mail envia e ao que a hospedagem processa. Atualize a página quando algum desses comportamentos mudar.
