// src/main.ts
import { createApp } from 'vue'
import App from './App.vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import router from './router'
import axios from 'axios'

// 基础配置，配置后端API地址
axios.defaults.baseURL = '/api' // 基础URL，结合代理配置
axios.defaults.timeout = 10000 // 请求超时时间

// 配置CORS，允许携带凭证
axios.defaults.withCredentials = true

const app = createApp(App)
app.use(ElementPlus)
app.use(router)
app.mount('#app')