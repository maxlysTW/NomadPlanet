<template>
  <div class="revenue-page">
    <div class="container">
      <div class="page-header">
        <h1 class="page-title">收益管理</h1>
        <p class="page-subtitle">查詢待領收益並一鍵領取</p>
      </div>

      <div class="grid">
        <div class="card">
          <div class="card-title">ETH 收益池</div>
          <div>待領：{{ pendingEth }}</div>
          <el-button type="primary" class="mt-1" :loading="loadingEth" @click="claimEth"
            >領取</el-button
          >
        </div>

        <div class="card">
          <div class="card-title">SPOD 收益池</div>
          <div>待領：{{ pendingSpod }}</div>
          <el-button type="primary" class="mt-1" :loading="loadingSpod" @click="claimSpod"
            >領取</el-button
          >
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRevenue } from '@/composables/useRevenue'
import { getContractAddresses } from '@/config/contracts'
import { formatEther } from '@/composables/useContract'

const { getPendingRevenue, claimRevenue } = useRevenue()
const addresses = getContractAddresses()

const P_ETH = 1
const P_SPOD = 2

const pendingEth = ref('0')
const pendingSpod = ref('0')
const loadingEth = ref(false)
const loadingSpod = ref(false)

async function refresh() {
  try {
    const eth = await getPendingRevenue(P_ETH)
    const spod = await getPendingRevenue(P_SPOD)
    pendingEth.value = formatEther(eth)
    pendingSpod.value = formatEther(spod)
  } catch {}
}

const claimEth = async () => {
  try {
    loadingEth.value = true
    await claimRevenue(P_ETH)
    await refresh()
  } finally {
    loadingEth.value = false
  }
}

const claimSpod = async () => {
  try {
    loadingSpod.value = true
    await claimRevenue(P_SPOD)
    await refresh()
  } finally {
    loadingSpod.value = false
  }
}

onMounted(refresh)
</script>

<style scoped>
.revenue-page {
  padding: 2rem 0;
  min-height: calc(100vh - 80px);
  background: #0f1419;
  color: #ffffff;
}

.page-header {
  text-align: center;
  margin-bottom: 3rem;
}

.page-title {
  font-size: 3rem;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 1rem;
}

.page-subtitle {
  font-size: 1.25rem;
  color: #b8c5d3;
}

.coming-soon {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.space-card {
  background: #1a2332;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 3rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.coming-soon-content {
  text-align: center;
  padding: 3rem;
}

.money-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.coming-soon-content h2 {
  font-size: 2rem;
  color: #ffffff;
  margin-bottom: 1rem;
}

.coming-soon-content p {
  color: #b8c5d3;
  margin-bottom: 2rem;
  font-size: 1.125rem;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.card {
  background: #1a2332;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 1.5rem;
}

.card-title {
  color: #ffffff;
  font-weight: 600;
  margin-bottom: 1rem;
  font-size: 1.25rem;
}

.btn-neon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 1rem 2rem;
  font-size: 1rem;
  font-weight: 600;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.btn-neon:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
}
</style>
