---
name: revisao-editorial
description: Revisa um conto do OpenTaleVerse e prepara o parecer editorial antes do commit. Use quando pedirem para revisar, conferir ou dar parecer sobre um conto, sua tradução, arte, narração ou direitos.
---

# Revisão editorial

O OpenTaleVerse é uma biblioteca ilustrada para crianças brasileiras lerem e ouvirem inglês. A revisão é somente de leitura: não edite arquivos, não delegue a subagentes e, no terminal, além de consultas, execute apenas `./run check`, `./run studio validate` e `./run studio export`. Faça todas as verificações ao seu alcance e entregue um parecer em português brasileiro sobre o conto, com evidências por cena e apenas as pendências que exigem ação humana.

## Revisão

1. Leia `AGENTS.md`, `README.md` e `docs/conteudo.md`. Use o ID informado; se houver um único conto em `content-source/`, reveja esse conto. Se houver mais de um e nenhum estiver indicado, peça a escolha pelo OpenCode.
2. Confira `story.json`, `images.json`, o storyboard e os registros de mídia do conto. Verifique se inglês, títulos e diálogos correspondem ao nível de leitura declarado; se as traduções em português brasileiro preservam sentido e tom; se o vocabulário contextual, os textos alternativos e a história são adequados ao público infantil. Aponte problemas com IDs de cena e frase.
3. Examine a capa e as imagens de cada cena, inteiras e em zoom. Refaça a revisão de arte do zero conforme `docs/revisao-de-arte.md`, sem reaproveitar o “conferido” de quem gerou as imagens: descreva o que vê antes de julgar e trate o que não der para decidir como defeito. Entregue no parecer (a) a tabela mão a mão por cena (braço e como soube, face visível, direção dos dedos, lado do polegar, dígitos e veredito), lembrando que contar dedos não basta e que polegar ausente ou irreconhecível é defeito; (b) a passada de continuidade das roupas e objetos, com os troncos de cada personagem lado a lado em todas as cenas, em especial bolsos, botões, laços e o que sai deles; e (c) as passadas de mãos e de rostos por personagem, em busca de cópias e de lateralidades repetidas. Confira também relação com o texto, continuidade de personagens e cenários, legibilidade e adequação infantil. Aponte arte provisória e verifique se a origem, a autoria ou geração por IA, as fontes e os direitos de publicação estão documentados. Crédito ou termos de um serviço não são por si só evidência de que os direitos foram revisados. Confirme que o material pode ser publicado sob CC BY 4.0 (`LICENSE-CONTENT.md`); peça confirmação se houver lacuna ou dúvida sobre material de terceiros. Aponte arquivos em `media/` que nenhum registro referencia.
4. Confira a presença da narração Kokoro, a voz usada, as marcações e os trechos de áudio. Na revisão por escuta, considere o conto inteiro, contrações, nomes, vocabulário e trechos reutilizados. Se não puder ouvir um arquivo ou não houver confirmação de escuta humana, marque a etapa correspondente como pendente. Testar a presença do MP3 não é revisar a narração.
5. Rode `./run check` na raiz do projeto. Use `./run studio export` se precisar atualizar o ambiente local. Trate falhas como pendências técnicas.
6. Para preparar a publicação, indique separadamente as pendências da revisão de privacidade e proteção infantil, incluindo LGPD, ECA Digital e registros da hospedagem, e da confirmação do plano Workers Free. Baseie essas verificações em evidências do projeto e fontes oficiais. A preparação não exige credenciais nem implica publicação.

## Parecer

Informe o conto, a versão e o commit revisado, indicando se há alterações ainda não commitadas. Para `texto`, `traducao`, `adequacao-infantil`, `arte`, `audio` e `direitos`, indique o que foi verificado, o que requer correção e o que ainda precisa de confirmação humana. Liste os bloqueios primeiro, com o local e a correção proposta. Se a revisão técnica e editorial assistida não apontar bloqueios, diga que o conto está pronto para a revisão humana.

A revisão humana dessas seis dimensões precede o commit. Aprovar a aparência do leitor ou uma alteração de código não equivale a rever o conto completo. Se for necessário obter a decisão do responsável, apresente as evidências e pendências pelo OpenCode. O responsável faz o commit e autoriza a publicação. Não crie nem altere arquivos de conteúdo ou mídias.
