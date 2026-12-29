<script setup lang="ts">
import { mailLink, site } from './config'

const contactLink = mailLink('Privacidade', 'Privacidade e dados pessoais')
</script>

<template>
  <article class="legal">
    <h1>Privacidade</h1>
    <p>Para pais, mães e responsáveis. Atualizada em 29 de dezembro de 2026.</p>

    <h2>Em resumo</h2>
    <p>O {{ site.name }} é uma biblioteca gratuita de histórias em inglês para crianças. Não pede cadastro, não tem publicidade, compras nem ferramentas de rastreamento, e não usa câmera ou microfone. A narração é feita por voz sintética, gerada antes da publicação.</p>

    <h2>O que fica no seu aparelho</h2>
    <ul>
      <li>Se você escolher o tema Claro ou Escuro, o navegador guarda essa preferência. Ela não é enviada a nós, e a opção Sistema a apaga.</li>
      <li>Ao tocar num botão de copiar, o texto escolhido (um trecho em inglês, o endereço de contato ou os dados da página) vai para a área de transferência do aparelho. O site não lê o que está nela.</li>
      <li>O navegador pode guardar páginas, imagens e áudios para abri-los mais rápido. Ao abrir um livro pela estante, guardamos no histórico dessa aba qual livro você escolheu, sua posição e quantos livros estavam visíveis, para que você possa voltar ao mesmo ponto.</li>
      <li>O texto da busca, o filtro de nível e o número da página aberta num livro aparecem no endereço. Se ele for recarregado ou compartilhado, essas informações seguem junto. Não digite dados pessoais na busca.</li>
    </ul>

    <h2>O que a hospedagem processa</h2>
    <p>O site é servido pela Cloudflare. Para entregar as páginas e proteger o serviço, ela processa dados técnicos de cada acesso, como endereço IP, tipo de navegador, data, hora e endereço solicitado. Esse tratamento pode ocorrer fora do Brasil e segue a <a href="https://www.cloudflare.com/privacypolicy/">política de privacidade da Cloudflare</a>, que também define por quanto tempo os dados são mantidos.</p>
    <p>Não usamos esses dados para identificar quem lê nem para criar perfis, e não ativamos ferramentas de análise de audiência.</p>

    <h2>Quando você escreve para nós</h2>
    <p>O contato é por e-mail. Os botões do site apenas preparam a mensagem no seu aplicativo: nada é enviado sem você confirmar. Se você escrever, recebemos seu endereço de e-mail, o nome configurado nele e o que a mensagem contiver. Num relato feito a partir de um livro, a mensagem preparada já traz a história, a página e a versão, e você pode apagar o que quiser antes de enviar.</p>
    <ul>
      <li>A caixa de entrada é do Gmail, um serviço do Google, que processa as mensagens conforme a <a href="https://policies.google.com/privacy">política de privacidade do Google</a>, possivelmente fora do Brasil.</li>
      <li>Usamos as mensagens para responder, corrigir o problema e atender pedidos e denúncias. Não as usamos para publicidade nem para criar perfis.</li>
      <li>Apagamos as mensagens em até 6 meses depois de resolvido o assunto. Denúncias graves são guardadas pelo tempo que o caso ou a lei exigir.</li>
    </ul>

    <h2>Crianças e adolescentes</h2>
    <p>Para ler e ouvir, não pedimos nome, idade, e-mail, foto ou qualquer outro dado da criança. Recomendamos que um adulto acompanhe a leitura. Mensagens para nós devem ser enviadas por um adulto, sem fotos, documentos nem dados pessoais de crianças.</p>

    <h2>Seus direitos e contato</h2>
    <p>A Lei Geral de Proteção de Dados (LGPD) permite, entre outros pedidos, saber se há tratamento de dados, acessá-los, corrigi-los ou pedir a exclusão. Não mantemos cadastro nem banco de dados de leitores. Se você nos escreveu, pode pedir para consultar, corrigir ou apagar a mensagem.</p>
    <p>Responsável pelo projeto: {{ site.owner }}. Contato: <a :href="contactLink">{{ site.contact }}</a>.</p>
  </article>
</template>
