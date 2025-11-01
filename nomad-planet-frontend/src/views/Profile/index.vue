<template>
  <div class="profile-page">
    <div class="container">
      <div class="page-header">
        <h1 class="page-title">個人中心</h1>
        <p class="page-subtitle">管理您的投資帳戶與驗證資訊</p>
      </div>

      <!-- 未連接錢包提示 -->
      <div v-if="!isConnected" class="empty-state">
        <el-alert type="warning" show-icon :closable="false">
          <template #title>
            <span>請先連接錢包以查看個人資訊</span>
          </template>
        </el-alert>
      </div>

      <!-- 用戶資訊卡片 -->
      <div v-else class="profile-content">
        <!-- 錢包資訊 -->
        <el-card class="info-card">
          <template #header>
            <div class="card-header">
              <span class="card-icon">🔗</span>
              <span class="card-title">錢包資訊</span>
            </div>
          </template>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">錢包地址：</span>
              <span class="info-value">{{ userAddress }}</span>
              <el-button size="small" text @click="copyAddress">複製</el-button>
            </div>
            <div class="info-item">
              <span class="info-label">網路：</span>
              <span class="info-value">{{ networkName }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">連接狀態：</span>
              <el-tag type="success">已連接</el-tag>
            </div>
          </div>
        </el-card>

        <!-- Self 驗證狀態 -->
        <el-card class="info-card">
          <template #header>
            <div class="card-header">
              <span class="card-icon">🛡️</span>
              <span class="card-title">身份驗證</span>
            </div>
          </template>
          <div class="verification-section">
            <div class="verification-status">
              <el-tag :type="isSelfVerified ? 'success' : 'warning'" size="large">
                {{ isSelfVerified ? '✅ 已驗證' : '⏳ 未驗證' }}
              </el-tag>
              <p v-if="!isSelfVerified" class="verification-hint">
                完成 Self 零知識身份驗證以解鎖所有投資功能
              </p>
              <el-button v-if="!isSelfVerified" type="primary" @click="showSelfDialog = true">
                立即驗證
              </el-button>
              <div v-else class="verified-info">
                <p>Session ID: {{ selfSessionId || 'N/A' }}</p>
                <el-button size="small" type="info" @click="showSelfDialog = true">
                  重新驗證
                </el-button>
              </div>
            </div>
          </div>
        </el-card>

        <!-- 投資統計 -->
        <el-card class="info-card">
          <template #header>
            <div class="card-header">
              <span class="card-icon">📊</span>
              <span class="card-title">投資統計</span>
            </div>
          </template>
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-value">{{ spodBalance }}</div>
              <div class="stat-label">SPOD 餘額</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ ethBalance }}</div>
              <div class="stat-label">ETH 餘額</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ totalInvested }}</div>
              <div class="stat-label">總投資額</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ pendingRewards }}</div>
              <div class="stat-label">待領收益</div>
            </div>
          </div>
        </el-card>

        <!-- 快速操作 -->
        <el-card class="info-card">
          <template #header>
            <div class="card-header">
              <span class="card-icon">⚡</span>
              <span class="card-title">快速操作</span>
            </div>
          </template>
          <div class="action-buttons">
            <el-button type="primary" @click="$router.push('/trading')">去交易</el-button>
            <el-button type="success" @click="$router.push('/staking')">查看質押</el-button>
            <el-button type="info" @click="$router.push('/revenue')">收益管理</el-button>
            <el-button type="warning" @click="$router.push('/portfolio')">投資組合</el-button>
          </div>
        </el-card>
      </div>
    </div>

    <!-- Self 驗證 Dialog -->
    <SelfVerificationDialog v-model="showSelfDialog" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { useWeb3Store } from '@/stores/web3'
import { getNetworkConfig } from '@/config/contracts'
import { useContract, formatEther } from '@/composables/useContract'
import SelfVerificationDialog from '@/components/self/SelfVerificationDialog.vue'

const web3Store = useWeb3Store()
const showSelfDialog = ref(false)

const isConnected = computed(() => web3Store.isConnected)
const userAddress = computed(() => web3Store.userAddress)
const isSelfVerified = computed(() => web3Store.isSelfVerified)
const selfSessionId = computed(() => web3Store.selfSessionId)

const networkConfig = getNetworkConfig()
const networkName = computed(() => networkConfig.name)

const spodBalance = ref('0.00')
const ethBalance = ref('0.00')
const totalInvested = ref('$0.00')
const pendingRewards = ref('0.00')

const loadUserData = async () => {
  if (!isConnected.value) return

  try {
    // 獲取 ETH 餘額
    const provider = web3Store.provider
    if (provider && userAddress.value) {
      const ethBal = await provider.getBalance(userAddress.value)
      ethBalance.value = parseFloat(formatEther(ethBal)).toFixed(4)
    }

    // 獲取 SPOD 餘額
    try {
      const spodContract = useContract('SPOD')
      const spodBal = await spodContract.balanceOf(userAddress.value)
      spodBalance.value = parseFloat(formatEther(spodBal)).toFixed(2)
    } catch {
      spodBalance.value = '0.00'
    }
  } catch (err) {
    console.error('載入用戶資料失敗:', err)
  }
}

onMounted(async () => {
  if (isConnected.value) {
    await loadUserData()
  }
})

watch(isConnected, async (connected) => {
  if (connected) {
    await loadUserData()
  }
})

const copyAddress = async () => {
  try {
    await navigator.clipboard.writeText(userAddress.value)
    ElMessage.success('地址已複製')
  } catch {
    ElMessage.error('複製失敗')
  }
}
</script>

<style scoped>
.profile-page {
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
  font-size: 2.5rem;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 0.5rem;
}

.page-subtitle {
  font-size: 1.125rem;
  color: #b8c5d3;
}

.empty-state {
  margin: 2rem 0;
}

.profile-content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.info-card {
  background: #1a2332;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #ffffff;
}

.card-title {
  color: #ffffff;
}

.card-icon {
  font-size: 1.25rem;
}

.info-grid {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.5rem 0;
}

.info-label {
  color: #8892b0;
  min-width: 100px;
}

.info-value {
  font-family: monospace;
  color: #ffffff;
  flex: 1;
  word-break: break-all;
}

.verification-section {
  padding: 1rem 0;
}

.verification-status {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  align-items: flex-start;
}

.verification-hint {
  color: #b8c5d3;
  font-size: 0.875rem;
}

.verified-info {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
  margin-top: 1rem;
}

.stat-item {
  text-align: center;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #64ffda;
  margin-bottom: 0.5rem;
}

.stat-label {
  font-size: 0.875rem;
  color: #8892b0;
}

.action-buttons {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

:deep(.el-card__header) {
  background: rgba(255, 255, 255, 0.05);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

:deep(.el-card__body) {
  padding: 1.5rem;
}
</style>
