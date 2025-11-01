<template>
  <div class="assets-page">
    <div class="container">
      <div class="page-header">
        <h1 class="page-title">{{ $t('assets.title') }}</h1>
        <p class="page-subtitle">{{ $t('assets.subtitle') }}</p>
      </div>

      <div class="coming-soon">
        <div class="space-card">
          <div class="coming-soon-content">
            <div class="rocket-icon">🚀</div>
            <h2>資產市場即將上線</h2>
            <p>我們正在準備優質的太空艙投資機會，敬請期待！</p>
            <div class="demo-actions">
              <el-button type="success" class="btn-neon xl" @click="loadNextId">
                讀取下一個 TokenId
              </el-button>
              <div v-if="nextId !== null" class="mt-2">下一個 TokenId：{{ nextId }}</div>
              <div class="mt-2">
                Self 狀態：<strong>{{ isSelfVerified ? '已驗證' : '未驗證' }}</strong>
              </div>
            </div>
            <div class="cta-row">
              <el-button type="primary" class="btn-neon lg" @click="$router.push('/fundraising')">
                前往 SPOD 募資
              </el-button>
              <el-button class="btn-neon lg" @click="$router.push('/fixed-sale')">
                前往固定價購買
              </el-button>
            </div>
            <el-button type="primary" class="btn-neon md" @click="$router.push('/')">
              返回首頁
            </el-button>
          </div>
        </div>
      </div>

      <!-- NFT 太空艙圖像展示 -->
      <div class="gallery">
        <h2 class="gallery-title">NFT 太空艙圖像</h2>
        <div class="media-grid">
          <img
            src="/NFT 太空艙圖像/NFT Gemini_Generated_Image_csjj6kcsjj6kcsjj.png"
            alt="NFT Image A"
          />
          <img
            src="/NFT 太空艙圖像/NFT Gemini_Generated_Image_tr0bpztr0bpztr0b.png"
            alt="NFT Image B"
          />
          <img
            src="/NFT 太空艙圖像/NFT - Gemini_Generated_Image_ie7fi4ie7fi4ie7f.png"
            alt="NFT Image C"
          />
          <img
            src="/NFT 太空艙圖像/NFT - Gemini_Generated_Image_gipddxgipddxgipd.png"
            alt="NFT Image D"
          />
          <img
            src="/NFT 太空艙圖像/NFT - Gemini_Generated_Image_9gj6vh9gj6vh9gj6.png"
            alt="NFT Image E"
          />
          <video
            src="/NFT 太空艙圖像/NFT visdeo grok-video-9246beb7-22de-4cb9-9b34-c2c41406085f.mp4"
            autoplay
            muted
            loop
            playsinline
          ></video>
          <video
            src="/NFT 太空艙圖像/NFT video grok-video-6b73d42f-b731-4623-9b14-352f0034f52c.mp4"
            autoplay
            muted
            loop
            playsinline
          ></video>
          <video
            src="/NFT 太空艙圖像/NFT video grok-video-d2f5e69e-b6c7-4c6f-ab5a-a5696d95a1ee.mp4"
            autoplay
            muted
            loop
            playsinline
          ></video>
          <video
            src="/NFT 太空艙圖像/NFT video grok-video-11bb20e6-03df-4911-a1d4-91e41a3f04c9.mp4"
            autoplay
            muted
            loop
            playsinline
          ></video>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAssetRegistry } from '@/composables/useAssetRegistry'
import { useWeb3Store } from '@/stores/web3'

const { getAssetInfo } = useAssetRegistry()
const nextId = ref<number | null>(null)
const web3 = useWeb3Store()
const isSelfVerified = computed(() => web3.isSelfVerified)

const loadNextId = async () => {
  try {
    // 使用連續查詢方式估算下一個 ID：讀取 tokenId=0 的資訊失敗時遞增
    // 若合約提供 getNextTokenId，可替換為直接呼叫
    for (let i = 1; i < 10_000; i++) {
      try {
        await getAssetInfo(i)
        continue
      } catch {
        nextId.value = i
        break
      }
    }
  } catch (e) {
    nextId.value = null
  }
}
</script>

<style scoped>
.assets-page {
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

.coming-soon {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.space-card {
  background: #1a2332;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 3rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.coming-soon-content {
  text-align: center;
  padding: 3rem;
}

.rocket-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.coming-soon-content h2 {
  font-size: 2rem;
  color: #ffffff;
  margin-bottom: 1rem;
}

.coming-soon-content p {
  color: #b8c5d3;
  margin-bottom: 2rem;
  font-size: 1.125rem;
}

.demo-actions { margin-bottom: 1.5rem; display: grid; gap: 10px; justify-items: center; }
.mt-2 {
  margin-top: 8px;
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
.btn-neon.md { padding: 0.8rem 1.6rem; }
.btn-neon.lg { padding: 1rem 2.2rem; }
.btn-neon.xl { padding: 1.1rem 2.6rem; font-size: 1.05rem; }

.btn-neon:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
}

.cta-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; justify-items: center; margin: 12px 0 16px; }

/* NFT Gallery */
.gallery {
  margin-top: 2rem;
}
.gallery-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0 0 12px;
}
.media-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
}
.media-grid img,
.media-grid video {
  width: 100%;
  height: 200px;
  object-fit: cover;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.08);
}
</style>
