import { createApp } from 'vue'
import App from './App.vue'

// Preserve o índice estático do Studio ao montar a navegação e o seletor de tema.
createApp(App, { directory: document.getElementById('story-index') }).mount('#app')
