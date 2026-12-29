<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import CopyButton from './CopyButton.vue'
import Icon from './Icon.vue'
import { mailLink, site } from './config'

// Com um livro, a janela relata um problema da página aberta; sem ele, é o contato geral.
const props = defineProps<{ book?: { title: string; page: number; version: string } }>()

const open = ref(false)
const dialog = ref<HTMLDialogElement>()
const copyError = ref('')
const title = computed(() => props.book ? 'Informar um problema' : 'Fale conosco')

// Para quem escreve por webmail: a primeira linha serve de assunto e mantém o marcador.
const pageDetails = computed(() => {
  const book = props.book
  return book
    ? [`[OTV Contato] ${book.title} - Página ${book.page}`, `História: ${book.title}`, `Página: ${book.page}`, `Versão: ${book.version}`].join('\n')
    : ''
})

const options = computed(() => {
  const topics = props.book
    ? [
        ['Tradução', 'Erro na tradução'],
        ['Áudio', 'Problema no áudio'],
        ['Imagem', 'Problema na ilustração'],
        ['Técnico', 'Problema técnico'],
        ['Conteúdo', 'Conteúdo inadequado'],
        ['Denúncia', 'Denúncia de violação de direitos'],
        ['Contato', 'Outro problema'],
      ]
    : [
        ['Sugestão', 'Sugestão'],
        ['Privacidade', 'Privacidade e dados pessoais'],
        ['Técnico', 'Problema técnico'],
        ['Denúncia', 'Denúncia de violação de direitos'],
        ['Contato', 'Outro assunto'],
      ]
  return topics.map(([tag, label]) => {
    const book = props.book
    const href = book
      ? mailLink(tag!, `${book.title} - Página ${book.page}`, [
          `História: ${book.title}`,
          `Página: ${book.page}`,
          `Versão: ${book.version}`,
          `Assunto: ${label}`,
          '',
          'Descreva o problema:',
          '',
        ])
      : mailLink(tag!, label!)
    return { label, href }
  })
})

async function show() {
  copyError.value = ''
  open.value = true
  await nextTick()
  dialog.value?.showModal()
}

function reportCopy(copied: boolean, fallback: string) {
  copyError.value = copied ? '' : `Não foi possível copiar. ${fallback}`
}
</script>

<template>
  <button :class="book ? 'button report-trigger' : 'footer-action'" type="button" aria-haspopup="dialog" @click="show">
    <Icon v-if="book" name="flag" />{{ title }}
  </button>
  <Teleport to="body">
    <!-- O clique no fundo atinge o próprio diálogo; dentro dele, atinge o painel. -->
    <dialog v-if="open" ref="dialog" class="contact" aria-labelledby="contact-title" @close="open = false" @click.self="dialog?.close()">
      <div class="contact-panel">
        <header>
          <h2 id="contact-title">{{ title }}</h2>
          <button class="button icon-button" type="button" aria-label="Fechar" @click="dialog?.close()"><Icon name="close" /></button>
        </header>
        <p v-if="book" class="muted"><span lang="en-US">{{ book.title }}</span> · Página {{ book.page }}</p>
        <p>Escolha o assunto para preparar a mensagem no seu aplicativo de e-mail.</p>
        <ul>
          <li v-for="option in options" :key="option.label"><a :href="option.href">{{ option.label }}</a></li>
        </ul>
        <p class="contact-note">Nada é enviado sem você confirmar no aplicativo. Se você é criança, peça a um adulto para enviar. Não inclua fotos, documentos nem dados pessoais de crianças.</p>
        <p class="contact-address">
          <span>Sem aplicativo de e-mail? Escreva para <strong>{{ site.contact }}</strong></span>
          <CopyButton :text="site.contact" label="Copiar endereço de e-mail" @result="reportCopy($event, 'Selecione o endereço e copie.')" />
        </p>
        <p v-if="book" class="contact-address">
          <span>Copie os dados desta página para colar na mensagem. A primeira linha é o assunto.</span>
          <CopyButton :text="pageDetails" label="Copiar dados da página" @result="reportCopy($event, 'Informe na mensagem a história e a página mostradas acima.')" />
        </p>
        <p class="audio-status" role="status">{{ copyError }}</p>
        <p class="contact-note"><a :href="site.privacy">Como tratamos as mensagens</a></p>
      </div>
    </dialog>
  </Teleport>
</template>
