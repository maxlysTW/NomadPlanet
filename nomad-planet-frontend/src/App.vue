<script setup lang="ts">
import { RouterView } from 'vue-router'
import Header from '@/components/layout/Header.vue'
import Footer from '@/components/layout/Footer.vue'
import { computed, onMounted } from 'vue'
import { useWeb3Store } from '@/stores/web3'

const web3Store = useWeb3Store()

const showBanner = computed(() => true)
const isConnected = computed(() => web3Store.isConnected)
const isCorrectNetwork = computed(() => web3Store.isCorrectNetwork)
const isSelfVerified = computed(() => web3Store.isSelfVerified)

const bannerType = computed(() => {
  if (!isConnected.value) return 'info'
  if (!isCorrectNetwork.value) return 'warning'
  if (!isSelfVerified.value) return 'warning'
  return 'success'
})

const bannerText = computed(() => {
  if (!isConnected.value) return '尚未連接錢包，請先連接以啟用完整功能'
  if (!isCorrectNetwork.value) return '請切換至 Arbitrum Sepolia 測試網以繼續使用'
  if (!isSelfVerified.value) return '尚未完成 Self 身份驗證，部分功能受限'
  return '就緒：網路與身份驗證正常'
})

onMounted(() => {
  // 恢復連線狀態，讓橫幅能即時反映
  web3Store.checkConnection().catch(() => {})
})
</script>

<template>
  <div id="app">
    <Header />
    <main>
      <div v-if="showBanner && isConnected" class="readiness-banner">
        <el-alert :title="bannerText" :type="bannerType" :closable="false" center />
      </div>
      <RouterView v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" :key="$route.path" />
        </transition>
      </RouterView>
    </main>
    <Footer />
  </div>
</template>

<style>
#app {
  min-height: 100vh;
  background: #0f1419;
}

main {
  min-height: calc(100vh - 80px);
}

.readiness-banner {
  position: sticky;
  top: 64px; /* below header */
  z-index: 900;
  padding: 8px 16px;
  background: rgba(15, 20, 25, 0.9);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

/* 快速淡入淡出過渡，避免頁面切換延遲 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
