<template>
  <div class="home" ref="homeRef">
    <!-- Parallax Background Earth -->
    <div
      class="parallax-earth"
      :style="{ transform: `translateY(calc(-50% + ${scrollOffset * 0.8}px))` }"
    >
      <div class="earth-sphere">
        <div class="earth-continents"></div>
        <div class="earth-atmosphere"></div>
      </div>
    </div>

    <!-- Hero Section -->
    <section class="hero">
      <div class="hero-background">
        <div class="gradient-overlay"></div>
        <!-- Floating side videos -->
        <video
          class="hero-float-video left blend-screen"
          src="/cabins/cabins01.mp4"
          muted
          autoplay
          loop
          playsinline
          preload="metadata"
        ></video>
        <video
          class="hero-float-video right blend-screen"
          src="/cabins/cabins02.mp4"
          muted
          autoplay
          loop
          playsinline
          preload="metadata"
        ></video>
      </div>
      <div class="container">
        <div class="hero-content">
          <h1 class="hero-title">{{ $t('home.title') }}</h1>
          <p class="hero-subtitle">{{ $t('home.subtitle') }}</p>
          <p class="hero-description">{{ $t('home.description') }}</p>
          <div class="hero-actions">
            <el-button type="primary" size="large" class="btn-primary" @click="handleGetStarted">
              {{ $t('home.getStarted') }}
            </el-button>
            <el-button size="large" class="btn-secondary" @click="handleLearnMore">
              {{ $t('home.learnMore') }}
            </el-button>
          </div>
        </div>
      </div>
    </section>

    <!-- Space Cabins Carousel -->
    <section class="cabins-carousel">
      <div class="container">
        <el-carousel height="380px" indicator-position="outside" :interval="5000" trigger="hover">
          <el-carousel-item>
            <video
              class="slide-media"
              src="/NFT 太空艙圖像/NFT visdeo grok-video-9246beb7-22de-4cb9-9b34-c2c41406085f.mp4"
              autoplay
              muted
              loop
              playsinline
            ></video>
          </el-carousel-item>
          <el-carousel-item>
            <video
              class="slide-media"
              src="/NFT 太空艙圖像/NFT video grok-video-6b73d42f-b731-4623-9b14-352f0034f52c.mp4"
              autoplay
              muted
              loop
              playsinline
            ></video>
          </el-carousel-item>
          <el-carousel-item>
            <img
              class="slide-media"
              src="/NFT 太空艙圖像/NFT Gemini_Generated_Image_csjj6kcsjj6kcsjj.png"
              alt="Cabin"
            />
          </el-carousel-item>
          <el-carousel-item>
            <img
              class="slide-media"
              src="/NFT 太空艙圖像/NFT - Gemini_Generated_Image_ie7fi4ie7fi4ie7f.png"
              alt="Cabin"
            />
          </el-carousel-item>
        </el-carousel>
      </div>
    </section>

    <!-- Platform Statistics -->
    <section class="platform-stats">
      <div class="container">
        <div class="stats-header">
          <el-tag type="success" effect="dark" class="live-tag">
            <span class="pulse-dot"></span>
            {{ $t('common.liveUpdates') }}
          </el-tag>
        </div>
        <div class="stats-grid">
          <div class="stat-card" data-aos="fade-up" data-aos-delay="0">
            <div class="stat-label">{{ $t('home.totalAssets') }}</div>
            <div class="stat-value">$2.5M</div>
            <div class="stat-change positive">+15.3%</div>
          </div>
          <div class="stat-card" data-aos="fade-up" data-aos-delay="100">
            <div class="stat-label">{{ $t('home.totalInvestors') }}</div>
            <div class="stat-value">1,250+</div>
            <div class="stat-change positive">+8.7%</div>
          </div>
          <div class="stat-card" data-aos="fade-up" data-aos-delay="200">
            <div class="stat-label">{{ $t('home.totalRevenue') }}</div>
            <div class="stat-value">$180K</div>
            <div class="stat-change positive">+12.5%</div>
          </div>
          <div class="stat-card" data-aos="fade-up" data-aos-delay="300">
            <div class="stat-label">{{ $t('home.averageYield') }}</div>
            <div class="stat-value">8.5%</div>
            <div class="stat-change positive">+2.1%</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Investment Types -->
    <section class="investment-types">
      <div class="container">
        <div class="section-header" data-aos="fade-up">
          <h2 class="section-title">{{ $t('home.investmentTypes') }}</h2>
          <p class="section-subtitle">{{ $t('home.investmentTypesDesc') }}</p>
        </div>
        <div class="types-grid">
          <div class="type-card" data-aos="flip-left" data-aos-delay="0">
            <div class="type-icon">🏗️</div>
            <h3 class="type-title">{{ $t('home.landProperties') }}</h3>
            <p class="type-desc">{{ $t('home.landDesc') }}</p>
            <div class="type-stats">
              <span class="stat-item">{{ $t('home.yield') }}: 6-10%</span>
            </div>
          </div>
          <div class="type-card" data-aos="flip-left" data-aos-delay="200">
            <div class="type-icon">🏡</div>
            <h3 class="type-title">{{ $t('home.realEstate') }}</h3>
            <p class="type-desc">{{ $t('home.realEstateDesc') }}</p>
            <div class="type-stats">
              <span class="stat-item">{{ $t('home.yield') }}: 8-12%</span>
            </div>
          </div>
          <div class="type-card" data-aos="flip-left" data-aos-delay="400">
            <div class="type-icon">🌾</div>
            <h3 class="type-title">{{ $t('home.commodities') }}</h3>
            <p class="type-desc">{{ $t('home.commoditiesDesc') }}</p>
            <div class="type-stats">
              <span class="stat-item">{{ $t('home.yield') }}: 5-9%</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- How It Works -->
    <section class="how-it-works">
      <div class="container">
        <div class="flow-content">
          <div class="flow-text" data-aos="fade-right">
            <h2 class="section-title">{{ $t('home.howItWorks') }}</h2>
            <p class="section-desc">{{ $t('home.howItWorksDesc') }}</p>
            <el-button type="primary" size="large" @click="handleGetStarted">
              {{ $t('home.getStarted') }}
            </el-button>
          </div>
          <div class="flow-visual" data-aos="fade-left">
            <div class="step-cards">
              <div class="step-card" data-aos="zoom-in" data-aos-delay="0">
                <div class="step-number">1</div>
                <h4 class="step-title">{{ $t('home.step1') }}</h4>
              </div>
              <div class="step-card" data-aos="zoom-in" data-aos-delay="200">
                <div class="step-number">2</div>
                <h4 class="step-title">{{ $t('home.step2') }}</h4>
              </div>
              <div class="step-card" data-aos="zoom-in" data-aos-delay="400">
                <div class="step-number">3</div>
                <h4 class="step-title">{{ $t('home.step3') }}</h4>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Why Choose Us -->
    <section class="why-choose">
      <div class="container">
        <div class="section-header" data-aos="fade-up">
          <h2 class="section-title">{{ $t('home.whyChoose') }}</h2>
        </div>
        <div class="features-grid">
          <div class="feature-card" data-aos="fade-up" data-aos-delay="0">
            <div class="feature-icon">🔒</div>
            <h3 class="feature-title">{{ $t('home.secureTransparent') }}</h3>
            <p class="feature-desc">{{ $t('home.secureDesc') }}</p>
          </div>
          <div class="feature-card" data-aos="fade-up" data-aos-delay="150">
            <div class="feature-icon">💰</div>
            <h3 class="feature-title">{{ $t('home.lowBarrier') }}</h3>
            <p class="feature-desc">{{ $t('home.lowBarrierDesc') }}</p>
          </div>
          <div class="feature-card" data-aos="fade-up" data-aos-delay="300">
            <div class="feature-icon">📊</div>
            <h3 class="feature-title">{{ $t('home.diversified') }}</h3>
            <p class="feature-desc">{{ $t('home.diversifiedDesc') }}</p>
          </div>
          <div class="feature-card" data-aos="fade-up" data-aos-delay="450">
            <div class="feature-icon">🚀</div>
            <h3 class="feature-title">{{ $t('home.highLiquidity') }}</h3>
            <p class="feature-desc">{{ $t('home.highLiquidityDesc') }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Platform Features -->
    <section class="platform-features">
      <div class="container">
        <div class="section-header" data-aos="fade-up">
          <h2 class="section-title">{{ $t('home.platformFeatures') }}</h2>
        </div>
        <div class="features-large-grid">
          <div class="feature-card-large" data-aos="slide-up" data-aos-delay="0">
            <div class="feature-icon">🏛️</div>
            <h3 class="feature-title">{{ $t('home.assetTokenization') }}</h3>
            <p class="feature-desc">{{ $t('home.assetTokenizationDesc') }}</p>
          </div>
          <div class="feature-card-large" data-aos="slide-up" data-aos-delay="200">
            <div class="feature-icon">💹</div>
            <h3 class="feature-title">{{ $t('home.revenueDistribution') }}</h3>
            <p class="feature-desc">{{ $t('home.revenueDistributionDesc') }}</p>
          </div>
          <div class="feature-card-large" data-aos="slide-up" data-aos-delay="400">
            <div class="feature-icon">⚖️</div>
            <h3 class="feature-title">{{ $t('home.governanceCompliance') }}</h3>
            <p class="feature-desc">{{ $t('home.governanceComplianceDesc') }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="cta-section">
      <div class="container">
        <div class="cta-content" data-aos="zoom-in">
          <h2 class="cta-title">{{ $t('home.ctaTitle') }}</h2>
          <p class="cta-desc">{{ $t('home.ctaDesc') }}</p>
          <el-button type="primary" size="large" @click="handleGetStarted">
            {{ $t('home.getStarted') }}
          </el-button>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'

const router = useRouter()
const { t } = useI18n()

const scrollOffset = ref(0)
const homeRef = ref<HTMLElement | null>(null)

const handleScroll = () => {
  // 使用 requestAnimationFrame 確保平滑更新
  requestAnimationFrame(() => {
    scrollOffset.value = window.scrollY
  })
}

onMounted(() => {
  // 立即執行一次以獲取初始值
  scrollOffset.value = window.scrollY

  // 監聽滾動事件，並使用 passive 提升性能
  window.addEventListener('scroll', handleScroll, { passive: true })

  // 監聽 resize 事件以處理視窗大小變化
  window.addEventListener('resize', handleScroll, { passive: true })

  // 確保 AOS 動畫在首頁載入時觸發
  setTimeout(() => {
    const AOS = (window as any).AOS
    if (AOS) {
      AOS.refreshHard()
    }
  }, 200)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('resize', handleScroll)
})

const handleGetStarted = () => {
  router.push('/assets')
}

const handleLearnMore = () => {
  router.push('/fundraising')
}
</script>

<style scoped>
.home {
  width: 100%;
  background: #0f1419;
  color: #ffffff;
  position: relative;
  overflow-x: hidden;
}

/* Parallax Earth Background */
.parallax-earth {
  position: fixed;
  top: 50%;
  right: -60px;
  width: 700px;
  height: 700px;
  z-index: 0;
  pointer-events: none;
  opacity: 0.5;
  mix-blend-mode: screen;
}

.earth-sphere {
  width: 100%;
  height: 100%;
  background: radial-gradient(
    circle at 30% 40%,
    #1a4d7a 0%,
    #0e3a52 30%,
    #083d5f 50%,
    #0a1a29 100%
  );
  border-radius: 50%;
  position: relative;
  box-shadow:
    inset -40px -40px 80px rgba(0, 0, 0, 0.6),
    inset 40px 40px 80px rgba(100, 150, 255, 0.2),
    0 0 100px rgba(100, 150, 255, 0.3);
}

.earth-continents {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image:
    radial-gradient(
      circle at 25% 35%,
      rgba(50, 120, 50, 0.4) 0%,
      rgba(50, 120, 50, 0.4) 3%,
      transparent 3%
    ),
    radial-gradient(
      circle at 40% 50%,
      rgba(60, 130, 60, 0.5) 0%,
      rgba(60, 130, 60, 0.5) 4%,
      transparent 4%
    ),
    radial-gradient(
      circle at 65% 45%,
      rgba(40, 100, 40, 0.4) 0%,
      rgba(40, 100, 40, 0.4) 3%,
      transparent 3%
    ),
    radial-gradient(
      circle at 30% 60%,
      rgba(50, 110, 50, 0.3) 0%,
      rgba(50, 110, 50, 0.3) 2.5%,
      transparent 2.5%
    );
  border-radius: 50%;
  animation: earthRotate 120s linear infinite;
}

.earth-atmosphere {
  position: absolute;
  top: -5%;
  left: -5%;
  width: 110%;
  height: 110%;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 40%, rgba(100, 150, 255, 0.1) 0%, transparent 70%);
  animation: earthPulse 4s ease-in-out infinite;
}

@keyframes earthRotate {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

@keyframes earthPulse {
  0%,
  100% {
    opacity: 0.5;
    transform: scale(1);
  }
  50% {
    opacity: 0.8;
    transform: scale(1.05);
  }
}

/* Hero Section */
.hero {
  position: relative;
  min-height: 90vh;
  display: flex;
  align-items: center;
  overflow: hidden;
  background: linear-gradient(135deg, rgba(26, 35, 50, 0.85) 0%, rgba(15, 20, 25, 0.95) 100%);
  backdrop-filter: blur(10px);
  color: white;
  z-index: 2;
}

.hero .container {
  max-width: 1200px; /* 確保所有語系內容在一個框內 */
  padding: 0 2rem;
}

.hero-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
}

.gradient-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.3) 0%, rgba(0, 0, 0, 0.1) 100%);
}

/* Floating side videos in hero */
.hero-float-video {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 32vw;
  max-width: 520px;
  min-width: 260px;
  height: auto;
  pointer-events: none; /* 不阻擋按鈕操作 */
  opacity: 0.85;
  filter: saturate(1.05) contrast(1.05);
}

.hero-float-video.left {
  left: -2vw;
}

.hero-float-video.right {
  right: -2vw;
}

/* 假性去背：若影片背景為黑色，使用 Screen 混合讓黑色變透明感 */
.blend-screen {
  mix-blend-mode: screen;
}

@media (max-width: 1024px) {
  .hero-float-video {
    width: 38vw;
    opacity: 0.75;
  }
}

@media (max-width: 768px) {
  .hero-float-video {
    display: none; /* 手機上避免干擾閱讀，可改為顯示縮小版 */
  }
}

.floating-shapes {
  position: absolute;
  width: 100%;
  height: 100%;
}

.shape {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  animation: float 20s infinite;
}

.shape-1 {
  width: 200px;
  height: 200px;
  top: 10%;
  left: 10%;
  animation-delay: 0s;
}

.shape-2 {
  width: 150px;
  height: 150px;
  top: 60%;
  right: 15%;
  animation-delay: 5s;
}

.shape-3 {
  width: 100px;
  height: 100px;
  bottom: 20%;
  left: 20%;
  animation-delay: 10s;
}

@keyframes float {
  0%,
  100% {
    transform: translateY(0) rotate(0deg);
  }
  33% {
    transform: translateY(-30px) rotate(120deg);
  }
  66% {
    transform: translateY(30px) rotate(240deg);
  }
}

.hero-content {
  position: relative;
  z-index: 1;
  text-align: center;
  padding: 4rem 0;
}

.hero-badge {
  display: inline-block;
  padding: 0.5rem 1.5rem;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50px;
  font-size: 0.875rem;
  font-weight: 500;
  margin-bottom: 2rem;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.hero-title {
  font-size: 4rem;
  font-weight: 800;
  line-height: 1.1;
  margin-bottom: 1.5rem;
  text-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  word-break: break-word;
  overflow-wrap: anywhere;
  hyphens: auto;
}

.hero-subtitle {
  font-size: 1.5rem;
  font-weight: 400;
  line-height: 1.6;
  margin-bottom: 3rem;
  opacity: 0.95;
  word-break: break-word;
  overflow-wrap: anywhere;
  hyphens: auto;
}

.hero-description {
  font-size: 1.125rem;
  line-height: 1.7;
  margin-bottom: 2rem;
  opacity: 0.9;
  color: white;
  word-break: break-word;
  overflow-wrap: anywhere;
  hyphens: auto;
}

.hero-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-bottom: 4rem;
}

.btn-primary {
  padding: 1rem 2.5rem;
  font-size: 1.125rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
}

.btn-secondary {
  padding: 1rem 2.5rem;
  font-size: 1.125rem;
  background: transparent;
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 12px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: white;
}

.trusted-by {
  margin-top: 4rem;
}

.trusted-label {
  font-size: 0.875rem;
  opacity: 0.8;
  margin-bottom: 1.5rem;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.logo-row {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 3rem;
  flex-wrap: wrap;
}

.logo-placeholder {
  padding: 1rem 2rem;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  font-weight: 600;
  opacity: 0.7;
  transition: all 0.3s ease;
}

.logo-placeholder:hover {
  opacity: 1;
  background: rgba(255, 255, 255, 0.2);
}

/* Platform Stats */
.platform-stats {
  padding: 4rem 0;
  background: #1a2332;
  position: relative;
  z-index: 1;
}

.stats-header {
  text-align: center;
  margin-bottom: 3rem;
}

.live-tag {
  padding: 0.5rem 1.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  border-radius: 50px;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.pulse-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: white;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
}

.stat-card {
  background: #0f1419;
  padding: 2rem;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  border-color: rgba(100, 255, 218, 0.5);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
}

.stat-label {
  font-size: 0.875rem;
  color: #8892b0;
  margin-bottom: 0.5rem;
  font-weight: 500;
}

.stat-value {
  font-size: 2.5rem;
  font-weight: 700;
  color: #64ffda;
  margin-bottom: 0.5rem;
}

.stat-change {
  font-size: 0.875rem;
  font-weight: 500;
}

.stat-change.positive {
  color: #4ade80;
}

.stat-change.negative {
  color: #ef4444;
}

/* Investment Types */
.investment-types {
  padding: 6rem 0;
  background: #0f1419;
  position: relative;
  z-index: 1;
}

.section-header {
  text-align: center;
  margin-bottom: 4rem;
}

.section-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: white;
  margin-bottom: 1rem;
  word-break: break-word;
  overflow-wrap: anywhere;
  hyphens: auto;
}

.section-subtitle {
  font-size: 1.125rem;
  color: #b8c5d3;
  margin-top: 1rem;
  word-break: break-word;
  overflow-wrap: anywhere;
  hyphens: auto;
}

.types-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
}

.type-card {
  text-align: center;
  padding: 3rem 2rem;
  border-radius: 16px;
  border: 2px solid rgba(255, 255, 255, 0.1);
  background: #1a2332;
  transition: all 0.3s ease;
}

.type-card:hover {
  border-color: rgba(100, 255, 218, 0.5);
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(100, 255, 218, 0.15);
}

.type-icon {
  font-size: 4rem;
  margin-bottom: 1.5rem;
}

.type-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #64ffda;
  margin-bottom: 1rem;
}

.type-desc {
  font-size: 1rem;
  color: #b8c5d3;
  line-height: 1.6;
  margin-bottom: 1.5rem;
}

.type-stats {
  display: flex;
  justify-content: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.stat-item {
  font-size: 0.875rem;
  color: #8892b0;
  font-weight: 500;
}

/* How It Works */
.how-it-works {
  padding: 6rem 0;
  background: linear-gradient(135deg, #1f2937 0%, #111827 100%);
  color: white;
  position: relative;
  z-index: 1;
}

.flow-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4rem;
  align-items: center;
}

.flow-text .section-title {
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 1rem;
  color: white;
  word-break: break-word;
  overflow-wrap: anywhere;
  hyphens: auto;
}

.flow-text .section-desc {
  font-size: 1.125rem;
  line-height: 1.7;
  margin-bottom: 2rem;
  opacity: 0.95;
  color: white;
  word-break: break-word;
  overflow-wrap: anywhere;
  hyphens: auto;
}

.flow-visual {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
}

.step-cards {
  display: flex;
  gap: 1rem;
}

.step-card {
  text-align: center;
  padding: 2rem 1.5rem;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
}

.step-number {
  font-size: 2.5rem;
  font-weight: 700;
  color: #667eea;
  margin-bottom: 0.75rem;
}

.step-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: white;
  margin-bottom: 0.5rem;
}

/* Why Choose Us */
.why-choose {
  padding: 6rem 0;
  background: #1a2332;
  position: relative;
  z-index: 1;
}

.why-choose .section-title {
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 1.5rem;
  color: white;
}

.why-choose .features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
}

.why-choose .feature-card {
  text-align: center;
  padding: 2.5rem 2rem;
  background: #0f1419;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
}

.why-choose .feature-card:hover {
  border-color: rgba(100, 255, 218, 0.5);
  transform: translateY(-4px);
}

.why-choose .feature-icon {
  font-size: 3rem;
  margin-bottom: 1.5rem;
}

.why-choose .feature-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #64ffda;
  margin-bottom: 0.75rem;
}

.why-choose .feature-desc {
  font-size: 1rem;
  color: #b8c5d3;
  line-height: 1.6;
}

/* Platform Features */
.platform-features {
  padding: 6rem 0;
  background: #0f1419;
  position: relative;
  z-index: 1;
}

.features-large-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 2rem;
}

.feature-card-large {
  background: #1a2332;
  padding: 3rem 2.5rem;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
}

.feature-card-large:hover {
  transform: translateY(-4px);
  border-color: rgba(100, 255, 218, 0.5);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.4);
}

.feature-card-large .feature-icon {
  font-size: 3.5rem;
  margin-bottom: 1.5rem;
}

.feature-card-large .feature-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #64ffda;
  margin-bottom: 1rem;
}

.feature-card-large .feature-desc {
  font-size: 1rem;
  color: #b8c5d3;
  line-height: 1.7;
}

/* CTA Section */
.cta-section {
  padding: 6rem 0;
  background: linear-gradient(135deg, #1f2937 0%, #111827 100%);
  color: white;
  position: relative;
  z-index: 1;
}

.cta-content {
  text-align: center;
  max-width: 800px;
  margin: 0 auto;
}

.cta-title {
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 1.5rem;
  color: white;
  word-break: break-word;
  overflow-wrap: anywhere;
  hyphens: auto;
}

.cta-desc {
  font-size: 1.25rem;
  line-height: 1.7;
  margin-bottom: 2.5rem;
  opacity: 0.9;
  color: white;
  word-break: break-word;
  overflow-wrap: anywhere;
  hyphens: auto;
}

/* Cabins carousel */
.cabins-carousel {
  padding: 2rem 0;
  background: #0f1419;
}
.slide-media {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 12px;
}

/* Responsive */
@media (max-width: 768px) {
  .hero-title {
    font-size: 2.5rem;
  }

  .hero-subtitle {
    font-size: 1.125rem;
  }

  .hero-actions {
    flex-direction: column;
  }

  .flow-content {
    grid-template-columns: 1fr;
  }

  .section-title {
    font-size: 2rem;
  }

  .cta-title {
    font-size: 2rem;
  }
}
</style>
