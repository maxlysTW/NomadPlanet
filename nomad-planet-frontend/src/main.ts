import './assets/styles/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import AOS from 'aos'
import 'aos/dist/aos.css'

// 將 AOS 暴露到 window 對象，方便其他組件使用
;(window as any).AOS = AOS

import App from './App.vue'
import router from './router'
import i18n from './plugins/i18n'

const app = createApp(App)

// 註冊 Element Plus 圖標
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(createPinia())
app.use(router)
app.use(ElementPlus)
app.use(i18n)

// 初始化 AOS - 僅在首頁使用動畫，其他頁面禁用以提升性能
AOS.init({
  duration: 400,
  easing: 'ease-out-cubic',
  once: true,
  mirror: false,
  disable: false, // 先初始化，然後根據路由控制
})

// 路由切換時優化：僅在首頁啟用 AOS，其他頁面禁用
router.beforeEach((to) => {
  // 僅首頁使用 AOS 動畫，其他頁面禁用以提升切換速度
  if (to.path === '/') {
    try {
      AOS.refreshHard()
    } catch {}
  }
})

router.afterEach((to) => {
  // 首頁啟用動畫，其他頁面禁用
  if (to.path === '/') {
    // 使用 nextTick 確保 DOM 已更新，然後刷新 AOS
    setTimeout(() => {
      requestAnimationFrame(() => {
        try {
          AOS.refreshHard()
        } catch {}
      })
    }, 100)
  }
})

app.mount('#app')
