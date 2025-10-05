import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'
import './assets/main.css'

const app = createApp(App)

// 注册 Element Plus
app.use(ElementPlus)

app.mount('#app')
