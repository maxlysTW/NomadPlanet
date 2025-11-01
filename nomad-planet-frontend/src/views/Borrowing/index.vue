<template>
  <div class="borrow-page">
    <div class="container">
      <div class="page-header">
        <h1>碎片代幣抵押借貸</h1>
        <p>將持有的碎片代幣抵押到池子，按成數借出資金並產生利息。</p>
      </div>
      <el-alert
        v-if="!ready"
        type="warning"
        title="Lending 合約尚未接入或未部署，介面先行展示。"
        :closable="false"
        class="mb-2"
      />

      <div class="card">
        <div class="grid">
          <el-input v-model="collateralToken" placeholder="Collateral ERC20 Address" />
          <el-input v-model="depositAmount" placeholder="Deposit Amount (ETH decimals)" />
          <el-button type="primary" :loading="loading" @click="onDeposit">存入抵押</el-button>
        </div>
      </div>

      <div class="card mt-1">
        <div class="grid">
          <el-input v-model="borrowAmount" placeholder="Borrow Amount (ETH)" />
          <el-button type="success" :loading="loading" @click="onBorrow">借款</el-button>
          <el-input v-model="repayAmount" placeholder="Repay Amount (ETH)" />
          <el-button type="warning" :loading="loading" @click="onRepay">還款</el-button>
        </div>
        <div class="info" v-if="userData">
          <div>Collateral: {{ userData.collateral }}</div>
          <div>Debt: {{ userData.debt }}</div>
          <div>LTV: {{ userData.ltv }} bp</div>
          <div>Health: {{ userData.health }}</div>
          <div>Interest: {{ userData.interestBP }} bp</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useLending } from '@/composables/useLending'
import { useWeb3Store } from '@/stores/web3'
import { ElMessage } from 'element-plus'

const lending = useLending()
const ready = lending.ready
const web3 = useWeb3Store()

const collateralToken = ref('')
const depositAmount = ref('0')
const borrowAmount = ref('0')
const repayAmount = ref('0')
const userData = ref<any>(null)
const loading = ref(false)

const refresh = async () => {
  try {
    if (!ready || !web3.userAddress) return
    userData.value = await lending.getUserData(web3.userAddress)
  } catch {}
}

onMounted(refresh)

const wrap = async (fn: () => Promise<any>) => {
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

const onDeposit = () => wrap(() => lending.depositCollateral(collateralToken.value, depositAmount.value))
const onBorrow = () => wrap(() => lending.borrow(borrowAmount.value))
const onRepay = () => wrap(() => lending.repay(repayAmount.value))
</script>

<style scoped>
.borrow-page { padding: 2rem 0; min-height: calc(100vh - 80px); background: #0f1419; color: #fff; }
.card { background: #1a2332; border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 16px; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 8px; }
.info { margin-top: 12px; color: #b8c5d3; }
.mb-2 { margin-bottom: 12px; }
.mt-1 { margin-top: 12px; }
</style>





