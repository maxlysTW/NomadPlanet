<template>
  <el-dialog
    v-model="visible"
    title="Self 零知識身份驗證"
    width="500px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
  >
    <div class="self-verification-dialog">
      <!-- 未開始 -->
      <div v-if="!sessionId" class="step-content">
        <div class="icon-large">📱</div>
        <h3>Self 零知識證明（推薦）</h3>
        <p>使用 Self App 進行身份驗證，保護您的隱私</p>
        <el-button type="primary" :loading="starting" @click="handleStart"> 開始驗證 </el-button>
      </div>

      <!-- 驗證方式選擇 -->
      <div
        v-else-if="sessionId && !verificationMethod && status !== 'approved'"
        class="step-content"
      >
        <div class="verification-method-selector">
          <h3>選擇驗證方式</h3>
          <div class="method-options">
            <el-button type="primary" size="large" @click="selectMethod('qr')" class="method-btn">
              <div class="method-icon">📷</div>
              <div class="method-title">掃描 QR 碼</div>
              <div class="method-desc">使用 Self App 掃描</div>
            </el-button>
            <el-button
              type="default"
              size="large"
              @click="selectMethod('phone')"
              class="method-btn"
            >
              <div class="method-icon">📱</div>
              <div class="method-title">手機號驗證</div>
              <div class="method-desc">輸入手機號接收驗證碼</div>
            </el-button>
          </div>
        </div>
      </div>

      <!-- QR 碼顯示 -->
      <div v-else-if="verificationMethod === 'qr' && status !== 'approved'" class="step-content">
        <div class="qr-section">
          <div class="back-button" @click="resetMethod">
            <el-icon><ArrowLeft /></el-icon>
            <span>返回選擇驗證方式</span>
          </div>
          <h3>請掃描 QR 碼</h3>
          <p>使用手機 Self App 掃描下方的 QR 碼</p>
          <div class="qr-container">
            <img v-if="qrImageUrl" :src="qrImageUrl" alt="QR Code" class="qr-image" />
            <div v-else class="qr-loading">
              <el-icon class="is-loading"><Loading /></el-icon>
              <p>正在生成 QR 碼...</p>
            </div>
          </div>
          <div class="session-info">
            <p><strong>Session ID:</strong> {{ sessionId }}</p>
          </div>
        </div>

        <div class="status-info">
          <el-alert :title="statusText" :type="statusType" :closable="false" />
        </div>

        <!-- 開發者選項 -->
        <div v-if="isDev" class="dev-options">
          <el-divider>開發者選項</el-divider>
          <el-button size="small" type="info" @click="handleTestMode">
            🧪 測試模式：跳過驗證
          </el-button>
          <el-button size="small" type="warning" @click="handleClear"> 🔄 清除驗證記錄 </el-button>
        </div>
      </div>

      <!-- 手機驗證 -->
      <div v-else-if="verificationMethod === 'phone' && status !== 'approved'" class="step-content">
        <div class="phone-verification-section">
          <div class="back-button" @click="resetMethod">
            <el-icon><ArrowLeft /></el-icon>
            <span>返回選擇驗證方式</span>
          </div>
          <h3>手機號驗證</h3>
          <p>輸入您的手機號碼，我們將發送驗證碼</p>

          <div class="phone-form" v-if="!codeSent">
            <el-form @submit.prevent="handleSendCode">
              <el-form-item label="手機號碼">
                <el-input
                  v-model="phoneNumber"
                  placeholder="請輸入手機號碼（例如：+886912345678）"
                  :disabled="sendingCode"
                  size="large"
                />
              </el-form-item>
              <el-button
                type="primary"
                :loading="sendingCode"
                :disabled="!phoneNumber || !isValidPhone"
                @click="handleSendCode"
                size="large"
                block
              >
                {{ sendingCode ? '發送中...' : '發送驗證碼' }}
              </el-button>
            </el-form>
          </div>

          <div class="code-form" v-else>
            <el-alert
              :title="`驗證碼已發送至 ${phoneNumber}`"
              type="success"
              :closable="false"
              style="margin-bottom: 1rem"
            />
            <el-alert
              v-if="demoCode"
              :title="`開發模式：驗證碼為 ${demoCode}`"
              type="warning"
              :closable="false"
              style="margin-bottom: 1rem"
            />
            <el-form @submit.prevent="handleVerifyCode">
              <el-form-item label="驗證碼">
                <el-input
                  v-model="verificationCode"
                  placeholder="請輸入 6 位數驗證碼"
                  :disabled="verifyingCode"
                  maxlength="6"
                  size="large"
                />
              </el-form-item>
              <div class="code-actions">
                <el-button
                  type="primary"
                  :loading="verifyingCode"
                  :disabled="!verificationCode || verificationCode.length !== 6"
                  @click="handleVerifyCode"
                  size="large"
                  block
                >
                  {{ verifyingCode ? '驗證中...' : '確認驗證' }}
                </el-button>
                <el-button
                  type="text"
                  @click="handleResendCode"
                  :disabled="cooldown > 0"
                  style="margin-top: 0.5rem"
                >
                  {{ cooldown > 0 ? `${cooldown} 秒後可重新發送` : '重新發送驗證碼' }}
                </el-button>
              </div>
            </el-form>
          </div>
        </div>

        <div class="status-info">
          <el-alert :title="statusText" :type="statusType" :closable="false" />
        </div>
      </div>

      <!-- 驗證成功 -->
      <div v-else-if="status === 'approved'" class="step-content success">
        <div class="icon-large">✅</div>
        <h3>驗證通過！</h3>
        <p>您的身份已成功驗證，現在可以使用平台的所有投資功能</p>
        <el-button type="primary" @click="handleClose">關閉</el-button>
      </div>

      <!-- 驗證失敗 -->
      <div v-else-if="status === 'rejected'" class="step-content error">
        <div class="icon-large">❌</div>
        <h3>驗證失敗</h3>
        <p>請確認您已正確完成 Self App 的身份驗證流程</p>
        <el-button type="primary" @click="handleRetry">重試</el-button>
        <el-button @click="handleClose">關閉</el-button>
      </div>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Loading, ArrowLeft } from '@element-plus/icons-vue'
import {
  startSelfVerification,
  getSelfStatus,
  sendPhoneVerificationCode,
  verifyPhoneCode,
} from '@/services/api/self'
import { useWeb3Store } from '@/stores/web3'

const props = defineProps<{
  modelValue: boolean
  autoStart?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  verified: []
}>()

const web3Store = useWeb3Store()

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const sessionId = ref<string | null>(null)
const qrImageUrl = ref<string | null>(null)
const status = ref<'pending' | 'approved' | 'rejected' | null>(null)
const starting = ref(false)
const pollInterval = ref<number | null>(null)
const verificationMethod = ref<'qr' | 'phone' | null>(null)

// 手機驗證相關
const phoneNumber = ref('')
const verificationCode = ref('')
const codeSent = ref(false)
const sendingCode = ref(false)
const verifyingCode = ref(false)
const demoCode = ref<string | null>(null)
const cooldown = ref(0)
let cooldownTimer: number | null = null

const isDev = computed(() => import.meta.env.DEV)
const isValidPhone = computed(() => {
  // 簡單的手機號驗證：允許 + 開頭或數字
  return phoneNumber.value.length >= 10
})

const statusText = computed(() => {
  switch (status.value) {
    case 'pending':
      return '等待手機驗證中...'
    case 'approved':
      return '驗證通過！'
    case 'rejected':
      return '驗證失敗，請重試'
    default:
      return '準備中...'
  }
})

const statusType = computed(() => {
  switch (status.value) {
    case 'approved':
      return 'success'
    case 'rejected':
      return 'error'
    default:
      return 'info'
  }
})

// 自動啟動驗證 - 監聽 visible 和 autoStart 變化
watch(
  [() => props.autoStart, () => visible.value],
  ([autoStart, isVisible]) => {
    if (autoStart && isVisible && !sessionId.value && !starting.value) {
      // 小延遲確保 Dialog 完全打開
      setTimeout(() => {
        handleStart()
      }, 300)
    }
  },
  { immediate: true },
)

// 清理輪詢和倒計時
onUnmounted(() => {
  if (pollInterval.value) {
    clearInterval(pollInterval.value)
  }
  if (cooldownTimer) {
    clearInterval(cooldownTimer)
  }
})

const buildQRUrl = (url: string) =>
  `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(url)}`

const handleStart = async () => {
  try {
    starting.value = true
    const result = await startSelfVerification()
    sessionId.value = result.sessionId
    status.value = 'pending'
    web3Store.selfSessionId = result.sessionId

    // 預設直接進入 QR 模式，降低操作步驟
    await selectMethod('qr')

    ElMessage.success('已啟動 Self 驗證，請選擇驗證方式')
  } catch (err: any) {
    ElMessage.error(err.message || '無法啟動 Self 驗證')
  } finally {
    starting.value = false
  }
}

const selectMethod = async (method: 'qr' | 'phone') => {
  verificationMethod.value = method

  if (method === 'qr' && sessionId.value) {
    // 生成 QR 碼（使用已存在的 session）
    try {
      // 從現有的 session 生成 QR URL
      const baseUrl = import.meta.env.VITE_SELF_API_URL || 'http://localhost:3000'
      const verificationUrl = `${baseUrl}/session/${sessionId.value}`
      qrImageUrl.value = buildQRUrl(verificationUrl)

      // 開始輪詢狀態
      startPolling()
    } catch (err: any) {
      ElMessage.error('無法生成 QR 碼')
      verificationMethod.value = null
    }
  }
}

const resetMethod = () => {
  verificationMethod.value = null
  phoneNumber.value = ''
  verificationCode.value = ''
  codeSent.value = false
  demoCode.value = null
  qrImageUrl.value = null
  if (pollInterval.value) {
    clearInterval(pollInterval.value)
    pollInterval.value = null
  }
}

const handleSendCode = async () => {
  if (!sessionId.value || !phoneNumber.value) return

  try {
    sendingCode.value = true
    const result = await sendPhoneVerificationCode(phoneNumber.value, sessionId.value)

    if (result.ok) {
      codeSent.value = true
      demoCode.value = result.demoCode || null

      // ;開始倒計時
      cooldown.value = 60
      if (cooldownTimer) clearInterval(cooldownTimer)
      cooldownTimer = window.setInterval(() => {
        cooldown.value--
        if (cooldown.value <= 0) {
          if (cooldownTimer) clearInterval(cooldownTimer)
          cooldownTimer = null
        }
      }, 1000)

      ElMessage.success('驗證碼已發送')
    } else {
      ElMessage.error('發送驗證碼失敗')
    }
  } catch (err: any) {
    ElMessage.error(err.response?.data?.message || err.message || '發送驗證碼失敗')
  } finally {
    sendingCode.value = false
  }
}

const handleVerifyCode = async () => {
  if (!sessionId.value || !phoneNumber.value || !verificationCode.value) return

  try {
    verifyingCode.value = true
    const result = await verifyPhoneCode(phoneNumber.value, verificationCode.value, sessionId.value)

    if (result.ok && result.verified) {
      status.value = 'approved'
      web3Store.isSelfVerified = true
      localStorage.setItem('self_verified', 'true')
      localStorage.setItem('self_sessionId', sessionId.value)

      ElMessage.success('✅ 手機驗證成功！')
      emit('verified')

      // 清理倒計時
      if (cooldownTimer) {
        clearInterval(cooldownTimer)
        cooldownTimer = null
      }

      // 3 秒後自動關閉
      setTimeout(() => {
        handleClose()
      }, 3000)
    } else {
      ElMessage.error(result.message || '驗證失敗，請檢查驗證碼')
    }
  } catch (err: any) {
    const errorMsg = err.response?.data?.message || err.message || '驗證失敗'
    ElMessage.error(errorMsg)

    // 如果是驗證碼錯誤，清空輸入框
    if (err.response?.data?.error === 'invalid_code') {
      verificationCode.value = ''
    }
  } finally {
    verifyingCode.value = false
  }
}

const handleResendCode = () => {
  codeSent.value = false
  verificationCode.value = ''
  demoCode.value = null
  handleSendCode()
}

const startPolling = () => {
  if (pollInterval.value) {
    clearInterval(pollInterval.value)
  }

  pollInterval.value = window.setInterval(async () => {
    if (!sessionId.value) return

    try {
      const result = await getSelfStatus(sessionId.value)
      status.value = result.status

      if (result.status === 'approved') {
        // 驗證成功
        web3Store.isSelfVerified = true
        localStorage.setItem('self_verified', 'true')
        localStorage.setItem('self_sessionId', sessionId.value)
        if (pollInterval.value) {
          clearInterval(pollInterval.value)
          pollInterval.value = null
        }
        ElMessage.success('✅ 驗證通過！')
        emit('verified')
        // 3 秒後自動關閉
        setTimeout(() => {
          handleClose()
        }, 3000)
      } else if (result.status === 'rejected') {
        // 驗證失敗
        if (pollInterval.value) {
          clearInterval(pollInterval.value)
          pollInterval.value = null
        }
      }
    } catch (err: any) {
      console.error('Polling error:', err)
    }
  }, 2000) // 每 2 秒檢查一次
}

const handleTestMode = () => {
  // 測試模式：直接標記為已驗證
  web3Store.isSelfVerified = true
  web3Store.selfSessionId = 'test-mode'
  localStorage.setItem('self_verified', 'true')
  localStorage.setItem('self_sessionId', 'test-mode')
  status.value = 'approved'
  ElMessage.success('🧪 測試模式：已跳過驗證')
  emit('verified')
  setTimeout(() => {
    handleClose()
  }, 2000)
}

const handleClear = () => {
  // 清除驗證記錄
  web3Store.isSelfVerified = false
  web3Store.selfSessionId = null
  sessionId.value = null
  qrImageUrl.value = null
  status.value = null
  resetMethod()
  localStorage.removeItem('self_verified')
  localStorage.removeItem('self_sessionId')
  if (pollInterval.value) {
    clearInterval(pollInterval.value)
    pollInterval.value = null
  }
  if (cooldownTimer) {
    clearInterval(cooldownTimer)
    cooldownTimer = null
  }
  ElMessage.success('已清除驗證記錄')
}

const handleRetry = () => {
  // 重試驗證
  sessionId.value = null
  qrImageUrl.value = null
  status.value = null
  handleStart()
}

const handleClose = () => {
  if (pollInterval.value) {
    clearInterval(pollInterval.value)
    pollInterval.value = null
  }
  if (cooldownTimer) {
    clearInterval(cooldownTimer)
    cooldownTimer = null
  }
  // 重置狀態
  resetMethod()
  visible.value = false
}
</script>

<style scoped>
.self-verification-dialog {
  text-align: center;
  padding: 1rem;
}

.step-content {
  padding: 1rem 0;
}

.icon-large {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.qr-section {
  margin-bottom: 1.5rem;
}

.qr-container {
  margin: 1.5rem 0;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 250px;
}

.qr-image {
  max-width: 100%;
  border: 2px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 1rem;
  background: white;
}

.qr-loading {
  padding: 2rem;
  color: #8892b0;
}

.session-info {
  margin-top: 1rem;
  padding: 0.5rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 4px;
  font-size: 0.875rem;
  font-family: monospace;
}

.status-info {
  margin: 1rem 0;
}

.dev-options {
  margin-top: 1.5rem;
  padding-top: 1rem;
}

.dev-options .el-button {
  margin: 0.25rem;
}

.success .icon-large {
  color: #67c23a;
}

.error .icon-large {
  color: #f56c6c;
}

/* 驗證方式選擇器 */
.verification-method-selector {
  padding: 1rem;
}

.method-options {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1.5rem;
}

.method-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1.5rem;
  height: auto;
  min-height: 120px;
}

.method-icon {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

.method-title {
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.method-desc {
  font-size: 0.875rem;
  color: #8892b0;
  margin-top: 0.25rem;
}

/* 手機驗證 */
.phone-verification-section {
  text-align: left;
}

.back-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #8892b0;
  cursor: pointer;
  margin-bottom: 1rem;
  font-size: 0.875rem;
  transition: color 0.2s ease;
}

.back-button:hover {
  color: #ffffff;
}

.phone-form,
.code-form {
  margin-top: 1.5rem;
}

.code-actions {
  margin-top: 1rem;
}

/* 表單輸入框樣式 */
:deep(.el-form-item__label) {
  color: #b8c5d3;
  margin-bottom: 0.5rem;
}

:deep(.el-input__wrapper) {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

:deep(.el-input__wrapper.is-focus) {
  border-color: rgba(100, 255, 218, 0.5);
  box-shadow: 0 0 0 1px rgba(100, 255, 218, 0.3) inset;
}
</style>
