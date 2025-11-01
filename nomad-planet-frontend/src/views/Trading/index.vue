<template>
  <div class="trading-page">
    <div class="container">
      <div class="page-header">
        <h1 class="page-title">{{ $t('trading.title') }}</h1>
        <p class="page-subtitle">{{ $t('trading.subtitle') }}</p>
      </div>

      <!-- 太空艙交易展示圖 -->
      <div class="showcase">
        <div class="show-grid">
          <img src="/NFT 太空艙圖像/NFT Gemini_Generated_Image_tr0bpztr0bpztr0b.png" alt="Cabin" />
          <img src="/NFT 太空艙圖像/NFT - Gemini_Generated_Image_9gj6vh9gj6vh9gj6.png" alt="Cabin" />
          <video src="/NFT 太空艙圖像/NFT video grok-video-d2f5e69e-b6c7-4c6f-ab5a-a5696d95a1ee.mp4" autoplay muted loop playsinline></video>
        </div>
      </div>

      <div class="grid">
        <div class="card">
          <div class="card-title">{{ $t('trading.buySPOD') }}</div>
          <div class="form-row">
            <el-input
              v-model="spodAmount"
              type="number"
              :placeholder="$t('trading.spodAmountPlaceholder')"
            />
            <el-button type="primary" @click="buySpod" :loading="loadingSpod">{{
              $t('common.buy')
            }}</el-button>
          </div>
          <div class="hint">{{ $t('trading.spodHint') }}</div>
        </div>

        <div class="card">
          <div class="card-title">{{ $t('trading.buyFraction') }}</div>
          <div class="form-row">
            <el-input v-model.number="tokenId" type="number" :placeholder="$t('trading.tokenIdPlaceholder')" />
            <el-input
              v-model="fractionAmount"
              type="number"
              :placeholder="$t('trading.fractionAmountPlaceholder')"
            />
            <el-input v-model="maxPay" type="number" :placeholder="$t('trading.maxPayPlaceholder')" />
            <el-button type="success" @click="buyFraction" :loading="loadingFraction">{{
              $t('common.buy')
            }}</el-button>
          </div>
          <div class="hint">{{ $t('trading.fractionHint') }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useContract, parseEther } from '@/composables/useContract'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const fundraisingSale = useContract('FundraisingSale')
const fixedPrice = useContract('FixedPriceFractionSale')

const spodAmount = ref('0.01')
const tokenId = ref<number>(1)
const fractionAmount = ref('1')
const maxPay = ref('0.1')
const loadingSpod = ref(false)
const loadingFraction = ref(false)

const buySpod = async () => {
  if (!spodAmount.value || parseFloat(spodAmount.value) <= 0) {
    ElMessage.warning(t('trading.amountRequired'))
    return
  }

  try {
    loadingSpod.value = true
    const tx = await fundraisingSale.buySPOD({ value: parseEther(spodAmount.value) })
    await tx.wait()
    ElMessage.success(t('common.success'))
  } catch (error: any) {
    console.error('Buy SPOD error:', error)
    ElMessage.error(error?.reason || error?.message || t('errors.transactionFailed'))
  } finally {
    loadingSpod.value = false
  }
}

const buyFraction = async () => {
  if (!tokenId.value || !fractionAmount.value || parseFloat(fractionAmount.value) <= 0) {
    ElMessage.warning(t('trading.fieldsRequired'))
    return
  }

  try {
    loadingFraction.value = true
    const tx = await fixedPrice.buyExact(tokenId.value, parseEther(fractionAmount.value), {
      value: parseEther(maxPay.value),
    })
    await tx.wait()
    ElMessage.success(t('common.success'))
  } catch (error: any) {
    console.error('Buy fraction error:', error)
    ElMessage.error(error?.reason || error?.message || t('errors.transactionFailed'))
  } finally {
    loadingFraction.value = false
  }
}
</script>

<style scoped>
.trading-page {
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

.btn-neon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 1rem 2rem;
  font-size: 1rem;
  font-weight: 600;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.btn-neon:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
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
.showcase { margin-bottom: 16px; }
.show-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
.show-grid img, .show-grid video { width: 100%; height: 160px; object-fit: cover; border-radius: 12px; border: 1px solid rgba(255,255,255,0.08); }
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
</style>
