# Revisão editorial

Use este guia para entregar um conto ou responder a “Revise o conto X”. O parecer é **somente de leitura**: examine o material, rode as verificações e indique correções. Deixe a edição do conto e das mídias, o commit e a publicação fora da revisão.

Identifique o conto pelo título ou ID. Se houver ambiguidade, peça apenas a identificação que falta. Confira a versão de `story.json`, o commit de referência e as alterações locais. Leia também `storyboard.md`, `images.json` e os registros de `media/`. Se o pedido for parcial, deixe claro o alcance da revisão.

## O que conferir

| Área | Evidência |
| --- | --- |
| Texto | Leia em sequência o nome, a sinopse, os títulos, a narração e os diálogos. Confira o arco narrativo e se o vocabulário, a sintaxe e as inferências ao longo do livro correspondem ao [nível declarado, de A1 a C2](texto-e-traducao.md#inglês-americano-e-ritmo). |
| Tradução | Compare os pares inglês/português e teste palavras, expressões e ocorrências com sentidos diferentes conforme [texto e tradução](texto-e-traducao.md). |
| Adequação infantil | Verifique linguagem, situações de medo ou violência, tom das imagens e desfecho para a faixa etária proposta. Em adaptações, compare as consequências e a lição com a versão de referência. |
| Arte | Percorra a capa e as cenas na ordem do livro, com o texto e as descrições alternativas. Aplique a [revisão visual](revisao-de-arte.md). No fim da produção, aproveite a leitura do conjunto já feita. Em um clone sem PNGs, examine os WebPs e declare essa limitação. Aponte arte provisória. |
| Áudio | Confira voz, marcações das frases, clipes de vocabulário e de títulos, inclusive `media/audio/_titles.json` e os fonemas em `trace`. Na escuta, inclua a narração inteira, títulos, trechos reutilizados, nomes, contrações e pronúncias distintas. Registre o que foi ouvido e o que ainda depende de escuta. |
| Direitos | Verifique [fontes e adaptações](texto-e-traducao.md#fonte-e-adaptação), origem, créditos e base de uso das mídias conforme a [licença de conteúdo](../LICENSE-CONTENT.md). Créditos e links para termos de serviço sozinhos não comprovam a autorização para distribuir material de terceiros. |

Rode `./run check` na raiz e verifique se há [mídias sem referência](conteudo.md#mídias-e-distribuição). Registre falhas técnicas ou verificações impossíveis. Um teste de reprodução comprova que o áudio toca; a qualidade da pronúncia exige escuta.

## Parecer

Entregue em português brasileiro, começando pelos bloqueios. Use o ID da cena e, quando couber, da frase ou da imagem. Cite a evidência concreta e sugira uma correção. Agrupe o que passou; relate por cena apenas os problemas e as dúvidas relevantes.

- **Identificação:** título, ID, versão, commit e alterações locais.
- **Correções necessárias:** onde, o que se observa e como resolver.
- **Verificado:** escopo das seis áreas, resultado dos testes e limitações.
- **Confirmação humana:** o que ainda requer leitura, observação, escuta ou confirmação de direitos.

Na entrega, use o link direto `/historia/<id>/` do leitor em execução. Se não houver bloqueios conhecidos, indique que o livro está pronto para revisão humana. Não declare como verificado o que não conseguiu examinar.

## Revisão humana

Antes do commit, o responsável revisa texto, tradução, adequação infantil, arte, áudio por escuta e direitos. A aprovação da interface ou de uma cena isolada não cobre o conto inteiro. Se houver ajustes, apresente novamente o que mudou. A [preparação para publicação](conteudo.md#publicação-estática) é uma etapa separada.
