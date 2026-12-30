# OpenTaleVerse

Biblioteca gratuita de histórias ilustradas para crianças brasileiras lerem e ouvirem inglês, com o sentido de cada palavra, tradução em português e narração.

**<https://opentaleverse.com>**

Leia as histórias no site, com busca por título e descrição. O fonte de cada uma fica em [`content-source/`](content-source/).

## Rodar localmente

Com Docker e Compose (Linux x86-64):

```sh
./run setup
./run dev     # http://127.0.0.1:5173/
```

`./run dev --lan` abre o app para outros aparelhos da rede, `./run check` valida o conteúdo e roda os testes e `./run help` lista os demais comandos.

## Criar uma história

Comece pelo [guia de criação com IA](docs/criar-conto-com-ia.md), da escolha do conto à revisão no leitor. Consulte o [contrato de conteúdo](docs/conteudo.md) para os arquivos, as mídias e os comandos do Studio.

## Gerar o site

Tudo o que está em `content-source/` vai para o build. `./run build` gera em `dist/` um site estático para Cloudflare Workers Static Assets (veja [`wrangler.jsonc`](wrangler.jsonc)) e falha se faltar imagem, áudio ou vocabulário. Os limites e o contrato dessa saída estão em [Publicação estática](docs/conteudo.md#publicação-estática).

## Licenças

- **Código:** [MIT](LICENSE).
- **Conteúdo** (textos, traduções, prompts, ilustrações e áudios): [CC BY 4.0](LICENSE-CONTENT.md), com atribuição aos contribuidores do OpenTaleVerse.
- **Narração:** gerada com [Kokoro v1.0](https://huggingface.co/hexgrad/Kokoro-82M), cujos pesos são Apache-2.0.
