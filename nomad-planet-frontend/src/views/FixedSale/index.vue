<template>
  <div class="fixedsale-page">
    <div class="container">
      <div class="page-header">
        <h1>Fixed Price Sale</h1>
        <p>Buy exact fractions at a fixed price.</p>
      </div>
      <div class="card">
        <div class="grid">
          <el-input v-model="tokenId" placeholder="TokenId" />
          <el-input v-model="amount" placeholder="Amount" />
          <el-input v-model="totalPrice" placeholder="Total Price (ETH)" />
          <el-button type="primary" :disabled="!saleInfo?.active" :loading="loading" @click="onBuy"
            >Buy</el-button
          >
        </div>
        <div class="info" v-if="saleInfo">
          <div>Active: {{ saleInfo.active ? 'Yes' : 'No' }}</div>
          <div>Price per fraction (ETH): {{ priceEth }}</div>
          <div>Remaining: {{ remaining?.toString?.() }}</div>
          <div>Ends in: {{ countdown }}</div>
          <div v-if="txHash">
            Tx: <a :href="explorerTx(txHash)" target="_blank" rel="noopener">{{ short(txHash) }}</a>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useFixedSale } from '@/composables/useSales'
import { formatEther } from '@/composables/useContract'
import { ElMessage } from 'element-plus'
import { getNetworkConfig } from '@/config/contracts'

const sale = useFixedSale()

const tokenId = ref('1')
const amount = ref('1')
const totalPrice = ref('0.01')
const loading = ref(false)
const saleInfo = ref<any>(null)
const remaining = ref<bigint | null>(null)
const txHash = ref('')

const priceEth = computed(() =>
  saleInfo.value ? formatEther(saleInfo.value.pricePerFraction ?? saleInfo.value.price ?? 0n) : '-',
)
const endSec = computed(() =>
  saleInfo.value ? Number(saleInfo.value.end ?? saleInfo.value.endTime ?? 0) : 0,
)
const countdown = computed(() => {
  if (!endSec.value) return '-'
  const ms = endSec.value * 1000 - Date.now()
  if (ms <= 0) return 'Ended'
  const h = Math.floor(ms / 3600000)
  const m = Math.floor((ms % 3600000) / 60000)
  const s = Math.floor((ms % 60000) / 1000)
  return `${h}h ${m}m ${s}s`
})

const explorerTx = (hash: string) => {
  const cfg = getNetworkConfig()
  const base = cfg.blockExplorer?.replace(/\/$/, '') || ''
  return `${base}/tx/${hash}`
}
const short = (h: string) => `${h.slice(0, 6)}...${h.slice(-4)}`

async function refresh() {
  if (!sale.ready || !tokenId.value) return
  try {
    saleInfo.value = await sale.getSaleInfo(tokenId.value)
    remaining.value = await sale.getRemaining(tokenId.value)
  } catch {}
}

watch(tokenId, refresh, { immediate: true })

const onBuy = async () => {
  try {
    loading.value = true
    const r = await sale.buyExact(tokenId.value, amount.value, totalPrice.value)
    txHash.value = r?.hash || ''
    ElMessage.success('Purchased')
    await refresh()
  } catch (e: any) {
    ElMessage.error(e?.message || 'Failed')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.fixedsale-page {
  padding: 2rem 0;
  min-height: calc(100vh - 80px);
  background: #0f1419;
  color: #ffffff;
}
.card {
  background: #1a2332;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 16px;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 8px;
}
.info {
  margin-top: 12px;
  color: #b8c5d3;
}
</style>
