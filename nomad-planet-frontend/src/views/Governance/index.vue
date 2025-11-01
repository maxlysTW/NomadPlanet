<template>
  <div class="governance-page">
    <div class="container">
      <div class="page-header">
        <h1 class="page-title">{{ $t('governance.title') }}</h1>
        <p class="page-subtitle">{{ $t('governance.subtitle') }}</p>
      </div>

      <div class="coming-soon">
        <div class="space-card">
          <div class="coming-soon-content">
            <div class="vote-icon">🗳️</div>
            <h2>治理中心功能開發中</h2>
            <p>我們正在開發去中心化治理功能，即將上線！</p>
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
// 治理中心頁面邏輯
</script>

<style scoped>
.governance-page {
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

.vote-icon {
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
</style>
