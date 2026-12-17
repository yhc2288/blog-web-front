import { createApp } from 'vue'
import { createPinia } from 'pinia'
import GuestLayout from '@/layouts/GuestLayout.vue'
import router from '@/router'
import './style.css'

const app = createApp(GuestLayout)
app.use(createPinia())
app.use(router)
app.mount('#app')
