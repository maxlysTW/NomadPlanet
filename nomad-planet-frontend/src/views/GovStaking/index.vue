<template>
  <div class="gov-page">
    <div class="container">
      <div class="page-header">
        <h1>治理代幣收益池</h1>
        <p>將碎片代幣抵押至治理池，依收益領取治理代幣。</p>
      </div>
      <el-alert v-if="!ready" type="warning" :closable="false" title="GovernanceStaking 合約尚未接入或未部署" />

      <div class="card">
        <div class="row">
          <el-input v-model="stakeAmount" placeholder="Stake Amount (ETH decimals)" />
          <el-button type="primary" :loading="loading" @click="onStake">Stake</el-button>
          <el-input v-model="withdrawAmount" placeholder="Withdraw Amount" />
          <el-button type="warning" :loading="loading" @click="onWithdraw">Withdraw</el-button>
          <el-button type="success" :loading="loading" @click="onClaim">Claim Rewards</el-button>
        </div>
        <div class="info" v-if="pendingText">Pending: {{ pendingText }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useGovStaking } from '@/composables/useLending'
import { useWeb3Store } from '@/stores/web3'
import { ElMessage } from 'element-plus'

const staking = useGovStaking()
const ready = staking.ready
const web3 = useWeb3Store()

const stakeAmount = ref('0')
const withdrawAmount = ref('0')
const pendingText = ref('0')
const loading = ref(false)

const refresh = async () => {
  try {
    if (!ready || !web3.userAddress) return
    pendingText.value = await staking.pending(web3.userAddress)
  } catch {}
}
onMounted(refresh)

const run = async (fn: () => Promise<any>) => {
  try {
    loading.value = true
    const r = await fn()
    ElMessage.success('Success')
    await refresh()
    return r
  } catch (e: any) {
    ElMessage.error(e?.message || 'Failed')
  } finally {
    loading.value = false
  }
}

const onStake = () => run(() => staking.stake(stakeAmount.value))
const onWithdraw = () => run(() => staking.withdraw(withdrawAmount.value))
const onClaim = () => run(() => staking.claim())
</script>

<style scoped>
.gov-page { padding: 2rem 0; min-height: calc(100vh - 80px); background: #0f1419; color: #fff; }
.card { background: #1a2332; border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 16px; }
.row { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 8px; }
.info { margin-top: 12px; color: #b8c5d3; }
</style>





