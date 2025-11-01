<template>
  <div class="error-page">
    <div class="container">
      <div class="error-content">
        <div class="space-card">
          <div class="error-visual">
            <div class="astronaut">👨‍🚀</div>
            <div class="stars">
              <div class="star" v-for="i in 15" :key="i"></div>
            </div>
          </div>
          <div class="error-text">
            <h1 class="error-code">404</h1>
            <h2 class="error-title">頁面不存在</h2>
            <p class="error-description">抱歉，您訪問的頁面已經消失在太空深處了...</p>
            <el-button type="primary" class="btn-neon" @click="$router.push('/')">
              返回首頁
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 404 錯誤頁面邏輯
</script>

<style scoped>
.error-page {
  padding: 4rem 0;
  min-height: calc(100vh - 80px);
  display: flex;
  align-items: center;
}

.error-content {
  text-align: center;
  max-width: 600px;
  margin: 0 auto;
}

.error-visual {
  position: relative;
  height: 200px;
  margin-bottom: 2rem;
}

.astronaut {
  font-size: 6rem;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  animation: float 3s ease-in-out infinite;
}

.stars {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.star {
  position: absolute;
  width: 2px;
  height: 2px;
  background: white;
  border-radius: 50%;
  animation: twinkle 2s infinite;
}

.star:nth-child(odd) {
  animation-delay: 1s;
}

@keyframes float {
  0%,
  100% {
    transform: translate(-50%, -50%) translateY(0px);
  }
  50% {
    transform: translate(-50%, -50%) translateY(-20px);
  }
}

@keyframes twinkle {
  0%,
  100% {
    opacity: 0.3;
  }
  50% {
    opacity: 1;
  }
}

.error-code {
  font-size: 6rem;
  font-weight: 800;
  color: var(--neon-cyan);
  margin-bottom: 1rem;
  background: linear-gradient(135deg, var(--neon-cyan), var(--neon-purple));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.error-title {
  font-size: 2rem;
  color: var(--space-light);
  margin-bottom: 1rem;
}

.error-description {
  color: rgba(232, 234, 246, 0.8);
  font-size: 1.125rem;
  margin-bottom: 2rem;
  line-height: 1.6;
}
</style>
