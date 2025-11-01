<template>
  <div class="fund-page">
    <div class="container">
      <div class="page-header">
        <h1>SPOD 募資</h1>
        <p>在銷售期間使用 ETH 購買 SPOD 代幣</p>
      </div>
      <div class="card">
        <div class="row row-top">
          <div class="field">
            <label>投入金額 (ETH)</label>
            <el-input v-model="amount" placeholder="輸入 ETH 數量" />
          </div>
          <div class="quick">
            <span>快捷金額</span>
            <div class="chips">
              <el-button size="small" @click="amount = minEth">最小</el-button>
              <el-button size="small" @click="amount = halfEth">50%</el-button>
              <el-button size="small" @click="amount = maxEth">最大</el-button>
            </div>
          </div>
          <el-button class="cta" type="primary" :loading="loading" :disabled="!info?.isActive" @click="onBuy">
            購買 SPOD
          </el-button>
        </div>

        <div class="divider" />

        <div class="stats">
          <div class="stat">
            <div class="label">狀態</div>
            <div class="value" :class="{ ok: info?.isActive }">{{ info?.isActive ? '進行中' : '尚未開始/已結束' }}</div>
          </div>
          <div class="stat">
            <div class="label">價格 (ETH / SPOD)</div>
            <div class="value">{{ priceEth }}</div>
          </div>
          <div class="stat">
            <div class="label">預估可得 SPOD</div>
            <div class="value">{{ estimatedSPOD }}</div>
          </div>
          <div class="stat">
            <div class="label">已售出</div>
            <div class="value">{{ info?.sold?.toString?.() ?? '-' }}</div>
          </div>
          <div class="stat">
            <div class="label">上限供應</div>
            <div class="value">{{ info?.maxSupply?.toString?.() ?? '-' }}</div>
          </div>
          <div class="stat">
            <div class="label">剩餘</div>
            <div class="value">{{ info?.remaining?.toString?.() ?? '-' }}</div>
          </div>
          <div class="stat">
            <div class="label">剩餘時間</div>
            <div class="value">{{ countdown }}</div>
          </div>
        </div>

        <div v-if="txHash" class="tx">
          交易哈希：
          <a :href="explorerTx(txHash)" target="_blank" rel="noopener">{{ short(txHash) }}</a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { useFundraising } from '@/composables/useSales'
import { formatEther } from '@/composables/useContract'
import { ElMessage } from 'element-plus'
import { getNetworkConfig } from '@/config/contracts'

const sale = useFundraising()
const info = ref<any>(null)
const amount = ref('0.05')
const loading = ref(false)
const txHash = ref('')

const priceEth = computed(() => (info.value ? formatEther(info.value.price) : '-'))
const endTimeSec = computed(() => (info.value ? Number(info.value.endTime) : 0))
const countdown = computed(() => {
  if (!endTimeSec.value) return '-'
  const ms = endTimeSec.value * 1000 - Date.now()
  if (ms <= 0) return 'Ended'
  const h = Math.floor(ms / 3600000)
  const m = Math.floor((ms % 3600000) / 60000)
  const s = Math.floor((ms % 60000) / 1000)
  return `${h}h ${m}m ${s}s`
})

const minEth = computed(() => (info.value ? formatEther(info.value.minPurchaseWei ?? 0n) : '0'))
const maxEth = computed(() => (info.value ? formatEther(info.value.maxPurchaseWei ?? 0n) : '0'))
const halfEth = computed(() =>
  info.value ? (Number(formatEther(info.value.maxPurchaseWei ?? 0n)) / 2).toString() : '0',
)

const estimatedSPOD = computed(() => {
  const p = Number(priceEth.value)
  const a = Number(amount.value || '0')
  if (!p || isNaN(p) || isNaN(a)) return '0'
  return (a / p).toFixed(4)
})

const explorerTx = (hash: string) => {
  const cfg = getNetworkConfig()
  const base = cfg.blockExplorer?.replace(/\/$/, '') || ''
  return `${base}/tx/${hash}`
}
const short = (h: string) => `${h.slice(0, 6)}...${h.slice(-4)}`

onMounted(async () => {
  try {
    if (sale.ready) {
      info.value = await sale.getSaleInfo()
    }
  } catch {}
})

const onBuy = async () => {
  try {
    loading.value = true
    const r = await sale.buy(amount.value)
    txHash.value = r?.hash || ''
    ElMessage.success('Purchased')
  } catch (e: any) {
    ElMessage.error(e?.message || 'Failed')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.fund-page {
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
.row {
  display: flex;
  gap: 8px;
}
.row-top {
  align-items: flex-end;
}
.field label {
  display: block;
  color: #d8e6ff;
  margin-bottom: 6px;
  font-size: 14px;
}
.cta {
  padding: 10px 18px;
  font-weight: 600;
}
.chips {
  display: flex;
  gap: 6px;
  align-items: center;
}
.quick { display: flex; align-items: center; gap: 8px; color: #9fb0c6; }
.divider { height: 1px; background: rgba(255,255,255,0.08); margin: 14px 0; }
.stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 10px; }
.stat { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 10px; padding: 10px; }
.label { color: #9fb0c6; font-size: 12px; margin-bottom: 4px; }
.value { color: #ffffff; font-weight: 600; }
.value.ok { color: #38d39f; }
.tx { margin-top: 12px; color: #b8c5d3; }
</style>
