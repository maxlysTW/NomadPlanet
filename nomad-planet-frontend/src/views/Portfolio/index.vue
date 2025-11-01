<template>
  <div class="portfolio-page">
    <div class="container">
      <!-- 頁面標題 -->
      <div class="page-header">
        <h1 class="page-title">{{ $t('portfolio.title') }}</h1>
        <p class="page-subtitle">{{ $t('portfolio.subtitle') }}</p>
      </div>

      <!-- 錢包連接區域 -->
      <div class="wallet-section" v-if="!web3Store.isConnected">
        <div class="wallet-info">
          <div class="wallet-text">未連接錢包</div>
          <el-button type="primary" @click="handleConnectWallet">
            {{ $t('wallet.connect') }}
          </el-button>
        </div>
      </div>

      <!-- 已連接錢包顯示 -->
      <div class="wallet-section" v-else>
        <div class="wallet-info">
          <div class="wallet-text">
            {{ $t('common.connectedWallet') }}: {{ web3Store.shortAddress }}
          </div>
          <el-button type="danger" @click="handleDisconnectWallet">
            {{ $t('wallet.disconnect') }}
          </el-button>
        </div>
      </div>

      <!-- 統計儀表板 -->
      <div class="stats-grid" data-aos="fade-up">
        <div class="stat-card">
          <div class="stat-number">{{ spodBalance }}</div>
          <div class="stat-label">SPOD {{ $t('portfolio.balance') }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-number">{{ stakedSPOD }}</div>
          <div class="stat-label">{{ $t('portfolio.staked') }} SPOD</div>
        </div>
        <div class="stat-card">
          <div class="stat-number">{{ fractionTokenCount }}</div>
          <div class="stat-label">{{ $t('portfolio.fractionTokens') }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-number">{{ pendingRewards }}</div>
          <div class="stat-label">{{ $t('portfolio.pendingRewards') }}</div>
        </div>
      </div>

      <!-- 標籤頁容器 -->
      <el-tabs v-model="activeTab" class="tabs-container">
        <!-- SPOD 投資標籤頁 -->
        <el-tab-pane :label="$t('portfolio.spodInvest')" name="spod">
          <div class="platform-grid">
            <!-- SPOD 購買 -->
            <el-card class="platform-card">
              <template #header>
                <div class="card-header">
                  <span class="card-icon">💰</span>
                  <span class="card-title">{{ $t('portfolio.buySPOD') }}</span>
                </div>
              </template>
              <div class="form-section">
                <el-form :model="spodForm" label-width="120px">
                  <el-form-item :label="$t('portfolio.ethAmount')">
                    <el-input-number
                      v-model="spodForm.amount"
                      :min="0.001"
                      :step="0.001"
                      :precision="3"
                      style="width: 100%"
                      @change="updateSPODEstimate"
                    />
                  </el-form-item>
                  <el-form-item :label="$t('portfolio.estimatedSPOD')">
                    <el-input v-model="spodEstimate" readonly />
                  </el-form-item>
                  <el-form-item>
                    <el-button type="primary" @click="buySPOD" :loading="loading">
                      {{ $t('portfolio.buySPOD') }}
                    </el-button>
                  </el-form-item>
                </el-form>
              </div>
            </el-card>

            <!-- SPOD 質押 -->
            <el-card class="platform-card">
              <template #header>
                <div class="card-header">
                  <span class="card-icon">🏦</span>
                  <span class="card-title">{{ $t('portfolio.stakeSPOD') }}</span>
                </div>
              </template>
              <div class="form-section">
                <el-form :model="stakeForm" label-width="120px">
                  <el-form-item :label="$t('portfolio.stakeAmount')">
                    <el-input-number
                      v-model="stakeForm.amount"
                      :min="0.001"
                      :step="0.001"
                      :precision="3"
                      style="width: 100%"
                    />
                  </el-form-item>
                  <el-form-item :label="$t('portfolio.availableBalance')">
                    <el-input v-model="spodBalance" readonly />
                  </el-form-item>
                  <el-form-item>
                    <el-button type="success" @click="stakeSPOD" :loading="loading">
                      {{ $t('portfolio.stake') }}
                    </el-button>
                    <el-button
                      type="warning"
                      @click="unstakeSPOD"
                      :loading="loading"
                      style="margin-left: 10px"
                    >
                      {{ $t('portfolio.unstake') }}
                    </el-button>
                  </el-form-item>
                </el-form>
              </div>
            </el-card>
          </div>
        </el-tab-pane>

        <!-- NFT 碎片投資標籤頁 -->
        <el-tab-pane :label="$t('portfolio.fractionInvest')" name="fraction">
          <div class="platform-grid">
            <!-- 固定價格購買 -->
            <el-card class="platform-card">
              <template #header>
                <div class="card-header">
                  <span class="card-icon">💵</span>
                  <span class="card-title">{{ $t('portfolio.fixedPriceBuy') }}</span>
                </div>
              </template>
              <div class="form-section">
                <el-form :model="fractionForm" label-width="140px">
                  <el-form-item :label="$t('portfolio.selectSale')">
                    <el-select
                      v-model="fractionForm.saleId"
                      placeholder="請選擇銷售"
                      style="width: 100%"
                    >
                      <el-option
                        v-for="sale in activeSales"
                        :key="sale.tokenId"
                        :label="sale.displayName"
                        :value="sale.tokenId"
                      />
                    </el-select>
                  </el-form-item>
                  <el-form-item :label="$t('portfolio.unitPrice')">
                    <el-input v-model="fractionForm.price" readonly />
                  </el-form-item>
                  <el-form-item :label="$t('portfolio.remainingAmount')">
                    <el-input v-model="fractionForm.remaining" readonly />
                  </el-form-item>
                  <el-form-item :label="$t('portfolio.purchaseAmount')">
                    <el-input-number
                      v-model="fractionForm.amount"
                      :min="1"
                      :step="1"
                      style="width: 100%"
                    />
                  </el-form-item>
                  <el-form-item :label="$t('portfolio.totalPrice')">
                    <el-input v-model="fractionForm.totalPrice" readonly />
                  </el-form-item>
                  <el-form-item>
                    <el-button type="primary" @click="buyFixedPrice" :loading="loading">
                      {{ $t('common.buy') }}
                    </el-button>
                  </el-form-item>
                </el-form>
              </div>
            </el-card>
          </div>
        </el-tab-pane>

        <!-- 收益管理標籤頁 -->
        <el-tab-pane :label="$t('portfolio.rewards')" name="rewards">
          <div class="platform-grid">
            <!-- SPOD 收益領取 -->
            <el-card class="platform-card">
              <template #header>
                <div class="card-header">
                  <span class="card-icon">💎</span>
                  <span class="card-title">{{ $t('portfolio.claimSPODRewards') }}</span>
                </div>
              </template>
              <div class="form-section">
                <el-form :model="rewardForm" label-width="120px">
                  <el-form-item :label="$t('portfolio.rewardToken')">
                    <el-select
                      v-model="rewardForm.token"
                      placeholder="請選擇收益代幣"
                      style="width: 100%"
                    >
                      <el-option label="SPOD" value="spod" />
                      <el-option label="ETH" value="eth" />
                    </el-select>
                  </el-form-item>
                  <el-form-item :label="$t('portfolio.pendingReward')">
                    <el-input v-model="rewardForm.amount" readonly />
                  </el-form-item>
                  <el-form-item>
                    <el-button type="success" @click="claimSPODRewards" :loading="loading">
                      {{ $t('portfolio.claimRewards') }}
                    </el-button>
                  </el-form-item>
                </el-form>
              </div>
            </el-card>

            <!-- 碎片代幣收益領取 -->
            <el-card class="platform-card">
              <template #header>
                <div class="card-header">
                  <span class="card-icon">🏆</span>
                  <span class="card-title">{{ $t('portfolio.claimFractionRewards') }}</span>
                </div>
              </template>
              <div class="form-section">
                <el-form :model="fractionRewardForm" label-width="120px">
                  <el-form-item :label="$t('portfolio.selectFractionToken')">
                    <el-select
                      v-model="fractionRewardForm.tokenId"
                      placeholder="請選擇碎片代幣"
                      style="width: 100%"
                    >
                      <el-option label="即將推出" value="" disabled />
                    </el-select>
                  </el-form-item>
                  <el-form-item :label="$t('portfolio.pendingReward')">
                    <el-input v-model="fractionRewardForm.amount" readonly />
                  </el-form-item>
                  <el-form-item>
                    <el-button type="success" @click="claimFractionRewards" :loading="loading">
                      {{ $t('portfolio.claimRewards') }}
                    </el-button>
                  </el-form-item>
                </el-form>
              </div>
            </el-card>
          </div>
        </el-tab-pane>

        <!-- 資產列表標籤頁 -->
        <el-tab-pane :label="$t('portfolio.assets')" name="assets">
          <el-card class="platform-card">
            <template #header>
              <div class="card-header">
                <span class="card-icon">📊</span>
                <span class="card-title">{{ $t('portfolio.myAssets') }}</span>
                <el-button type="primary" @click="refreshAssets" style="margin-left: auto">
                  {{ $t('common.refresh') }}
                </el-button>
              </div>
            </template>
            <div class="asset-list" v-loading="assetsLoading">
              <div v-if="userAssets.length === 0" class="empty-state">
                <p>{{ $t('common.noData') }}</p>
              </div>
              <div v-else class="asset-items">
                <div v-for="asset in userAssets" :key="asset.id" class="asset-item">
                  <div class="asset-info">
                    <div class="asset-name">{{ asset.name }}</div>
                    <div class="asset-details">
                      {{ $t('portfolio.balance') }}: {{ asset.balance }}
                    </div>
                  </div>
                  <div class="asset-actions">
                    <el-button type="primary" size="small">{{ $t('portfolio.stake') }}</el-button>
                  </div>
                </div>
              </div>
            </div>
          </el-card>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useWeb3Store } from '@/stores/web3'
import { useI18n } from 'vue-i18n'
import { ElMessage } from 'element-plus'

const { t } = useI18n()
const web3Store = useWeb3Store()

// 狀態變量
const activeTab = ref('spod')
const loading = ref(false)
const assetsLoading = ref(false)

// 統計數據
const spodBalance = ref('0')
const stakedSPOD = ref('0')
const fractionTokenCount = ref('0')
const pendingRewards = ref('0')

// 表單數據
const spodForm = ref({ amount: 0 })
const stakeForm = ref({ amount: 0 })
const fractionForm = ref({
  saleId: '',
  price: '',
  remaining: '',
  amount: 0,
  totalPrice: '',
})
const rewardForm = ref({
  token: '',
  amount: '',
})
const fractionRewardForm = ref({
  tokenId: '',
  amount: '',
})
const spodEstimate = ref('0 SPOD')

// 銷售列表
const activeSales = ref<any[]>([])
const userAssets = ref<any[]>([])

// 連接錢包
const handleConnectWallet = async () => {
  try {
    await web3Store.connect()
    await loadUserData()
    ElMessage.success(t('wallet.connectSuccess'))
  } catch (error: any) {
    ElMessage.error(error.message || t('wallet.connectFailed'))
  }
}

// 斷開錢包
const handleDisconnectWallet = async () => {
  try {
    await web3Store.disconnect()
    resetData()
    ElMessage.success(t('wallet.disconnectSuccess'))
  } catch (error: any) {
    ElMessage.error(error.message)
  }
}

// 重置數據
const resetData = () => {
  spodBalance.value = '0'
  stakedSPOD.value = '0'
  fractionTokenCount.value = '0'
  pendingRewards.value = '0'
  userAssets.value = []
}

// 載入用戶數據
const loadUserData = async () => {
  if (!web3Store.isConnected) return

  try {
    // TODO: 調用合約獲取用戶數據
    // await updateUserStats()
    // await loadActiveSales()
    // await refreshAssets()
  } catch (error) {
    console.error('載入用戶數據失敗:', error)
  }
}

// 更新SPOD預估
const updateSPODEstimate = () => {
  // TODO: 根據當前匯率計算
  spodEstimate.value = `${(spodForm.value.amount * 1000).toFixed(2)} SPOD`
}

// 購買SPOD
const buySPOD = async () => {
  if (!web3Store.isConnected) {
    ElMessage.warning(t('wallet.connectFirst'))
    return
  }

  loading.value = true
  try {
    // TODO: 調用合約購買SPOD
    ElMessage.success(t('common.success'))
    await loadUserData()
  } catch (error: any) {
    ElMessage.error(error.message || t('common.error'))
  } finally {
    loading.value = false
  }
}

// 質押SPOD
const stakeSPOD = async () => {
  if (!web3Store.isConnected) {
    ElMessage.warning(t('wallet.connectFirst'))
    return
  }

  loading.value = true
  try {
    // TODO: 調用合約質押SPOD
    ElMessage.success(t('common.success'))
    await loadUserData()
  } catch (error: any) {
    ElMessage.error(error.message || t('common.error'))
  } finally {
    loading.value = false
  }
}

// 解質押SPOD
const unstakeSPOD = async () => {
  if (!web3Store.isConnected) {
    ElMessage.warning(t('wallet.connectFirst'))
    return
  }

  loading.value = true
  try {
    // TODO: 調用合約解質押SPOD
    ElMessage.success(t('common.success'))
    await loadUserData()
  } catch (error: any) {
    ElMessage.error(error.message || t('common.error'))
  } finally {
    loading.value = false
  }
}

// 購買固定價格碎片
const buyFixedPrice = async () => {
  if (!web3Store.isConnected) {
    ElMessage.warning(t('wallet.connectFirst'))
    return
  }

  loading.value = true
  try {
    // TODO: 調用合約購買碎片
    ElMessage.success(t('common.success'))
    await loadUserData()
  } catch (error: any) {
    ElMessage.error(error.message || t('common.error'))
  } finally {
    loading.value = false
  }
}

// 領取SPOD收益
const claimSPODRewards = async () => {
  if (!web3Store.isConnected) {
    ElMessage.warning(t('wallet.connectFirst'))
    return
  }

  loading.value = true
  try {
    // TODO: 調用合約領取收益
    ElMessage.success(t('common.success'))
    await loadUserData()
  } catch (error: any) {
    ElMessage.error(error.message || t('common.error'))
  } finally {
    loading.value = false
  }
}

// 領取碎片代幣收益
const claimFractionRewards = async () => {
  if (!web3Store.isConnected) {
    ElMessage.warning(t('wallet.connectFirst'))
    return
  }

  loading.value = true
  try {
    // TODO: 調用合約領取收益
    ElMessage.success(t('common.success'))
    await loadUserData()
  } catch (error: any) {
    ElMessage.error(error.message || t('common.error'))
  } finally {
    loading.value = false
  }
}

// 刷新資產
const refreshAssets = async () => {
  assetsLoading.value = true
  try {
    // TODO: 調用合約獲取用戶資產
    // 模擬數據
    setTimeout(() => {
      userAssets.value = [
        { id: 1, name: 'SPOD Token', balance: '1000 SPOD' },
        { id: 2, name: 'LAND #001 Fraction', balance: '500 碎片' },
      ]
      assetsLoading.value = false
    }, 1000)
  } catch (error) {
    assetsLoading.value = false
    ElMessage.error(t('common.error'))
  }
}

onMounted(() => {
  if (web3Store.isConnected) {
    loadUserData()
  }
})
</script>

<style scoped>
.portfolio-page {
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

.wallet-section {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
}

.wallet-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.wallet-text {
  color: #ffffff;
  font-size: 1rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: #1a2332;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 1.5rem;
  text-align: center;
}

.stat-number {
  font-size: 2rem;
  font-weight: 700;
  color: #64ffda;
  margin-bottom: 0.5rem;
}

.stat-label {
  color: #b8c5d3;
  font-size: 0.9rem;
}

.tabs-container {
  background: #1a2332;
  border-radius: 12px;
  padding: 1.5rem;
}

.platform-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
}

.platform-card {
  background: #0f1419;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.card-icon {
  font-size: 1.5rem;
}

.card-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #ffffff;
}

.form-section {
  padding-top: 1rem;
}

.asset-list {
  min-height: 200px;
}

.empty-state {
  text-align: center;
  padding: 3rem;
  color: #8892b0;
}

.asset-items {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.asset-item {
  background: #0f1419;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.asset-info {
  flex: 1;
}

.asset-name {
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 0.25rem;
}

.asset-details {
  font-size: 0.9rem;
  color: #8892b0;
}

.asset-actions {
  display: flex;
  gap: 0.5rem;
}

:deep(.el-tabs__header) {
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

:deep(.el-tabs__item) {
  color: #8892b0;
}

:deep(.el-tabs__item.is-active) {
  color: #64ffda;
}

:deep(.el-tabs__active-bar) {
  background-color: #64ffda;
}

:deep(.el-input__inner) {
  background: #0f1419;
  border-color: rgba(255, 255, 255, 0.1);
  color: #ffffff;
}

:deep(.el-input__inner:focus) {
  border-color: #64ffda;
}

:deep(.el-select .el-input__inner) {
  background: #0f1419;
  border-color: rgba(255, 255, 255, 0.1);
  color: #ffffff;
}
</style>
