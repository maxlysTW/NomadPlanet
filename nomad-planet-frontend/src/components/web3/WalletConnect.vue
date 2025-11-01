<template>
  <div class="wallet-connect">
    <template v-if="!isConnected">
      <el-button type="primary" :loading="isConnecting" @click="handleConnect">
        <template #icon>
          <IconWallet />
        </template>
        連接錢包
      </el-button>
    </template>

    <div v-else class="connected-actions">
      <el-dropdown @command="handleCommand">
        <el-button type="success">
          <span class="wallet-info">
            <IconWallet class="mr-1" />
            {{ shortAddress }}
          </span>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item disabled>
              <div class="dropdown-item">
                <span class="label">地址:</span>
                <span class="value">{{ userAddress }}</span>
              </div>
            </el-dropdown-item>
            <el-dropdown-item disabled>
              <div class="dropdown-item">
                <span class="label">網絡:</span>
                <span class="value">{{ networkName }}</span>
              </div>
            </el-dropdown-item>
            <el-dropdown-item divided command="disconnect"> 斷開連接 </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>

      <el-button class="ml-2" type="warning" plain @click="showSelfDialog = true">
        <span v-if="!isSelfVerified">Self 驗證</span>
        <span v-else>Self 已驗證 ✅</span>
      </el-button>
    </div>

    <el-alert v-if="error" :title="error" type="error" :closable="false" class="mt-2" />

    <!-- Self 驗證 Dialog -->
    <SelfVerificationDialog
      v-model="showSelfDialog"
      :auto-start="shouldAutoStart"
      @verified="handleVerified"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useWeb3Store } from '@/stores/web3'
import { getNetworkConfig } from '@/config/contracts'
import IconWallet from './IconWallet.vue'
import SelfVerificationDialog from '@/components/self/SelfVerificationDialog.vue'

const web3Store = useWeb3Store()

const isConnected = computed(() => web3Store.isConnected)
const isConnecting = computed(() => web3Store.isConnecting)
const userAddress = computed(() => web3Store.userAddress)
const shortAddress = computed(() => web3Store.shortAddress)
const error = computed(() => web3Store.error)
const isSelfVerified = computed(() => web3Store.isSelfVerified)

const networkConfig = getNetworkConfig()
const networkName = computed(() => networkConfig.name)

const showSelfDialog = ref(false)
const shouldAutoStart = ref(false)

// 檢查本地儲存的驗證狀態
onMounted(async () => {
  const savedVerified = localStorage.getItem('self_verified')
  const savedSessionId = localStorage.getItem('self_sessionId')
  if (savedVerified === 'true' && savedSessionId) {
    web3Store.isSelfVerified = true
    web3Store.selfSessionId = savedSessionId
  }

  // 若使用者已連接錢包（例如瀏覽器記住連線），恢復狀態並檢查是否需要驗證
  try {
    const ok = await web3Store.checkConnection()
    if (ok && !web3Store.isSelfVerified) {
      // 初次進入頁面且已連接但未驗證，立即觸發
      setTimeout(() => {
        shouldAutoStart.value = true
        showSelfDialog.value = true
      }, 1000)
    }
  } catch {}
})

// 連接錢包後自動彈出驗證選項（如果未驗證）- 強制立即觸發
watch(
  [() => web3Store.isConnected, () => web3Store.isSelfVerified],
  ([connected, verified]) => {
    if (connected && !verified && !showSelfDialog.value) {
      console.log('[Self] 錢包已連接，彈出驗證 Dialog')
      // 立即彈出，不延遲
      shouldAutoStart.value = true
      showSelfDialog.value = true
    }
  },
  { immediate: true }, // 改為 immediate 確保立即檢查
)

const handleConnect = async () => {
  try {
    await web3Store.connect()
    ElMessage.success('錢包連接成功！')
  } catch (err: any) {
    ElMessage.error(err.message || '連接失敗')
  }
}

const handleCommand = async (command: string) => {
  if (command === 'disconnect') {
    try {
      await web3Store.disconnect()
      ElMessage.success('已斷開連接')
    } catch (err: any) {
      ElMessage.error(err.message || '斷開失敗')
    }
  }
}

const handleVerified = () => {
  showSelfDialog.value = false
  shouldAutoStart.value = false
}
</script>

<style scoped>
.wallet-connect {
  display: flex;
  flex-direction: column;
}



.connected-actions {
  display: flex;
  align-items: center;
}

.wallet-info {
  display: flex;
  align-items: center;
}

.mr-1 {
  margin-right: 4px;
}

.dropdown-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dropdown-item .label {
  font-size: 12px;
  color: #909399;
}

.dropdown-item .value {
  font-size: 12px;
  font-family: monospace;
  word-break: break-all;
}

.mt-2 {
  margin-top: 8px;
}

.ml-2 {
  margin-left: 8px;
}
</style>
