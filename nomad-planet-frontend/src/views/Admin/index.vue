<template>
  <div class="admin-page">
    <div class="container">
      <div class="page-header">
        <h1>Admin Console</h1>
        <p>Mint asset, fractionalize, create fixed sale, configure fundraising, and manage KYC.</p>
      </div>

      <el-tabs type="border-card">
        <el-tab-pane label="Mint Asset">
          <div class="grid">
            <el-input v-model="mint.to" placeholder="Recipient address" />
            <el-input v-model="mint.uri" placeholder="IPFS Metadata URI" />
            <el-input v-model="mint.assetType" placeholder="Asset Type bytes32 (e.g. 0x...)" />
            <el-input v-model="mint.cost" placeholder="Asset Cost (ETH)" />
            <el-button type="primary" :loading="loadingMint" @click="onMint">Mint</el-button>
          </div>
        </el-tab-pane>

        <el-tab-pane label="Fractionalize">
          <div class="grid">
            <el-input v-model="frac.tokenId" placeholder="TokenId" />
            <el-input v-model="frac.unitType" placeholder="Asset Type bytes32" />
            <el-input v-model="frac.unitPrice" placeholder="Unit Price (ETH)" />
            <el-button @click="onSetUnitPrice">Set Unit Price</el-button>
            <el-button type="primary" :loading="loadingFrac" @click="onFractionalize">Fractionalize</el-button>
          </div>
        </el-tab-pane>

        <el-tab-pane label="Fixed Sale">
          <div class="grid">
            <el-input v-model="sale.tokenId" placeholder="TokenId" />
            <el-input v-model="sale.fractionToken" placeholder="Fraction Token Address" />
            <el-input v-model="sale.price" placeholder="Price per fraction (ETH)" />
            <el-input v-model="sale.amount" placeholder="Total amount" />
            <el-input v-model.number="sale.duration" placeholder="Duration (hours)" />
            <el-button type="primary" :loading="loadingSale" @click="onCreateSale">Create Sale</el-button>
          </div>
        </el-tab-pane>

        <el-tab-pane label="Fundraising">
          <div class="grid">
            <el-input v-model="fund.price" placeholder="Price (ETH/token)" />
            <el-input v-model="fund.min" placeholder="Min purchase (ETH)" />
            <el-input v-model="fund.max" placeholder="Max purchase (ETH)" />
            <el-button @click="onUpdateFundConfig">Update Config</el-button>
            <el-input v-model.number="fund.duration" placeholder="Duration (hours)" />
            <el-input v-model="fund.maxSupply" placeholder="Max Supply (wei decimals)" />
            <el-button type="primary" :loading="loadingFund" @click="onStartFundraising">Start Sale</el-button>
          </div>
        </el-tab-pane>

        <el-tab-pane label="KYC">
          <div class="grid">
            <el-input v-model="kyc.user" placeholder="User address" />
            <el-input v-model.number="kyc.days" placeholder="Days" />
            <el-button @click="onGrantKYC">Grant</el-button>
            <el-button type="danger" @click="onRevokeKYC">Revoke</el-button>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAdmin } from '@/composables/useAdmin'
import { ElMessage } from 'element-plus'

const admin = useAdmin()

const loadingMint = ref(false)
const loadingFrac = ref(false)
const loadingSale = ref(false)
const loadingFund = ref(false)

const mint = ref({ to: '', uri: '', assetType: '', cost: '1' })
const frac = ref({ tokenId: '', unitType: '', unitPrice: '0.01' })
const sale = ref({ tokenId: '', fractionToken: '', price: '0.001', amount: '0', duration: 24 })
const fund = ref({ price: '0.001', min: '0.01', max: '1', duration: 72, maxSupply: '1000000000000000000000000' })
const kyc = ref({ user: '', days: 30 })

const handle = async (fn: () => Promise<any>, loading: any) => {
  try {
    loading.value = true
    const r = await fn()
    ElMessage.success('Success')
    return r
  } catch (e: any) {
    ElMessage.error(e?.message || 'Failed')
  } finally {
    loading.value = false
  }
}

const onMint = () => handle(() => admin.mintAsset(mint.value.to, mint.value.uri, mint.value.assetType, mint.value.cost), loadingMint)
const onSetUnitPrice = () => handle(() => admin.setUnitPrice(frac.value.unitType, frac.value.unitPrice), loadingFrac)
const onFractionalize = () => handle(() => admin.fractionalize(frac.value.tokenId), loadingFrac)
const onCreateSale = () =>
  handle(
    () =>
      admin.createFixedSale(
        sale.value.tokenId,
        sale.value.fractionToken,
        sale.value.price,
        sale.value.amount,
        sale.value.duration,
      ),
    loadingSale,
  )
const onUpdateFundConfig = () =>
  handle(async () => {
    await admin.setFundraisingPrice(fund.value.price)
    await admin.setFundraisingLimits(fund.value.min, fund.value.max)
  }, loadingFund)
const onStartFundraising = () => handle(() => admin.startFundraising(fund.value.duration, fund.value.maxSupply), loadingFund)
const onGrantKYC = () => handle(() => admin.grantKYC(kyc.value.user, kyc.value.days), loadingFund)
const onRevokeKYC = () => handle(() => admin.revokeKYC(kyc.value.user), loadingFund)
</script>

<style scoped>
.admin-page {
  padding: 2rem 0;
  min-height: calc(100vh - 80px);
  background: #0f1419;
  color: #ffffff;
}
.page-header {
  margin-bottom: 1rem;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 12px;
  align-items: start;
}
</style>





