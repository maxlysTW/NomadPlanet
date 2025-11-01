<template>
  <div class="staking-page">
    <div class="container">
      <div class="page-header">
        <h1 class="page-title">質押系統</h1>
        <p class="page-subtitle">選擇質押池、輸入數量與鎖定期，提交交易即可</p>
      </div>

      <div class="grid">
        <div class="card">
          <div class="card-title">質押</div>
          <div class="form-row">
            <el-select v-model="pool" placeholder="選擇池">
              <el-option label="HOUSE 池 (sHF)" value="house" />
              <el-option label="LAND 池 (sLF)" value="land" />
            </el-select>
            <el-input v-model="amount" type="number" placeholder="數量" />
            <el-input v-model.number="months" type="number" placeholder="鎖定月數" />
            <el-button type="success" :loading="loadingStake" @click="stake">質押</el-button>
          </div>
          <div class="hint">HOUSE: 3-12 月；LAND: 6-24 月</div>
        </div>

        <div class="card">
          <div class="card-title">我的狀態</div>
          <div>質押數量：{{ userInfo?.amount ?? '0' }}</div>
          <div>待領獎勵：{{ pending }}</div>
          <div>解鎖時間：{{ unlockTime }}</div>
          <div class="form-row mt-1">
            <el-button type="primary" :loading="loadingClaim" @click="claim">領取獎勵</el-button>
            <el-input v-model="withdrawAmount" type="number" placeholder="提取數量" />
            <el-button type="warning" :loading="loadingWithdraw" @click="withdraw">提取</el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watchEffect } from 'vue'
import { useStaking, type StakingPool } from '@/composables/useStaking'

const pool = ref<StakingPool>('house')
const amount = ref('1')
const months = ref<number>(3)
const withdrawAmount = ref('0')
const pending = ref('0')
const userInfo = ref<{ amount: string; lockedUntil: number } | null>(null)
const unlockTime = computed(() =>
  userInfo.value?.lockedUntil ? new Date(userInfo.value.lockedUntil * 1000).toLocaleString() : '',
)

const loadingStake = ref(false)
const loadingClaim = ref(false)
const loadingWithdraw = ref(false)

let staking = useStaking(pool.value)

watchEffect(async () => {
  staking = useStaking(pool.value)
  await refresh()
})

async function refresh() {
  try {
    pending.value = await staking.pendingReward()
    const info = await staking.getUserInfo()
    userInfo.value = { amount: info.amount, lockedUntil: info.lockedUntil }
  } catch {}
}

const stake = async () => {
  try {
    loadingStake.value = true
    await staking.deposit(amount.value, months.value)
    await refresh()
  } finally {
    loadingStake.value = false
  }
}

const claim = async () => {
  try {
    loadingClaim.value = true
    await staking.claim()
    await refresh()
  } finally {
    loadingClaim.value = false
  }
}

const withdraw = async () => {
  try {
    loadingWithdraw.value = true
    await staking.withdraw(withdrawAmount.value)
    await refresh()
  } finally {
    loadingWithdraw.value = false
  }
}
</script>

<style scoped>
.staking-page {
  padding: 2rem 0;
  min-height: calc(100vh - 80px);
  background: #0f1419;
  color: #ffffff;
}
.page-header {
  text-align: center;
  margin-bottom: 2rem;
}
.page-title {
  font-size: 2rem;
  font-weight: 700;
}
.page-subtitle {
  color: #b8c5d3;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 16px;
}
.card {
  background: #1a2332;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 16px;
}
.card-title {
  font-weight: 700;
  margin-bottom: 12px;
  color: #ffffff;
}
.form-row {
  display: flex;
  gap: 8px;
  align-items: center;
}
.hint {
  margin-top: 8px;
  color: #b8c5d3;
  font-size: 12px;
}
.mt-1 {
  margin-top: 8px;
}
</style>
