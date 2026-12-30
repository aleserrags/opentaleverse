# OpenTaleVerse

Biblioteca de histórias ilustradas para crianças brasileiras lerem e ouvirem inglês. Priorize os fluxos de escolher um livro e ler uma cena em celular e tablet.

## Estrutura e operação

- `apps/web/`: estante e leitor em Vue/TypeScript. Centralize nome, endereço público e títulos das páginas em `src/site.json`, exposto por `src/config.ts` e lido pelo Studio no build.
- `schemas/content-v1.schema.json`: contrato editorial e público. O Studio valida os dados e o frontend gera os tipos a partir dele.
- `studio/`: CLI Python/uv. `content-source/<id>/`: fonte de cada conto e suas mídias. Adicionar um livro dispensa mudanças no leitor.
- Use o Compose pelos comandos `./run setup`, `./run dev`, `./run studio --help`, `./run check`, `./run build` e `./run down`. Veja [como rodar o projeto](README.md).
- O desenvolvimento (`.content/`) e o build (`dist/`) usam o mesmo acervo. Tudo em `content-source/` entra no próximo build. Não crie modos de prévia, rascunho ou aprovação.
- O site é estático, para Cloudflare Workers Free com Static Assets, sem Worker de aplicação, SSR, APIs de leitura ou IA generativa em execução no site.

## Como trabalhar

- Leia o guia da tarefa antes de começar e siga seus links conforme avançar. Os exemplos no acervo registram decisões de cada história; os guias orientam o trabalho novo.
- Respeite o escopo do pedido. Uma revisão produz um parecer. Ao corrigir, preserve o que já foi aprovado e atualize apenas o necessário.
- Mantenha cada regra no guia correspondente. Deixe o `README.md` curto, sem lista de histórias, contagens ou procedimentos de publicação.
- Código sob [MIT](LICENSE); conteúdo sob [CC BY 4.0](LICENSE-CONTENT.md). Nunca versione credenciais, dados do ambiente pessoal, originais ou amostras de voz.
- Antes de um commit de conto, aguarde a revisão humana. Publicar exige confirmação explícita do responsável para aquela publicação.

## Documentação por tarefa

| Pedido | Leia primeiro |
| --- | --- |
| “Qual conto podemos criar?”, criar ou retomar uma história | [Criação com IA](docs/criar-conto-com-ia.md) |
| Adaptar, escrever, traduzir ou anotar vocabulário | [Texto e tradução](docs/texto-e-traducao.md) |
| Planejar o storyboard, escrever prompts ou gerar imagens | [Direção de arte](docs/direcao-de-arte.md) |
| Examinar ou corrigir uma ilustração | [Revisão de arte](docs/revisao-de-arte.md) |
| “Revise o conto”, dar parecer ou preparar a revisão humana | [Revisão editorial](docs/revisao-editorial.md) |
| Editar arquivos do conto, importar arte, gerar áudio ou alterar o Studio | [Contrato de conteúdo](docs/conteudo.md) |
| Trabalhar na estante, no leitor, na acessibilidade ou na privacidade | [Estante e leitor](docs/leitor.md) |
| Alterar a prévia do site | [Banner](docs/conteudo.md#banner-do-site) |
| Preparar o build ou a publicação | [Publicação estática](docs/conteudo.md#publicação-estática) |
