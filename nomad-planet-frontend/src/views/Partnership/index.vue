<template>
  <div class="partner-page">
    <div class="container">
      <div class="hero">
        <img class="hero-img" src="/遊牧村招商/商店 Gemini_Generated_Image_p83leep83leep83l.png" alt="Nomad Planet" />
        <h1>合作招商 Partnership</h1>
        <p>
          Nomad Planet 專注於實體資產代幣化（RWA）。我們與物業方、品牌方、基金與節點夥伴合作，共同打造透明、可組合的資產市場與收益網路。
        </p>
        <div class="cta">
          <el-button type="primary" @click="contact">聯繫我們</el-button>
          <el-button @click="$router.push('/assets')">了解投資方案</el-button>
        </div>
        <div class="showcase">
          <img src="/遊牧村招商/畫廊 Gemini_Generated_Image_20cl3s20cl3s20cl.png" alt="Gallery" />
          <img src="/遊牧村招商/咖啡店 Gemini_Generated_Image_i2flasi2flasi2fl.png" alt="Cafe" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ElMessageBox } from 'element-plus'

const contact = () => {
  ElMessageBox.alert('請發信至 business@nomad-planet.example，或透過首頁表單留下聯繫方式。', '聯繫窗口', {
    confirmButtonText: 'OK',
  })
}
</script>

<style scoped>
.partner-page { padding: 2rem 0; min-height: calc(100vh - 80px); background: #0f1419; color: #fff; }
.hero { text-align: center; max-width: 840px; margin: 0 auto; }
.hero-img { width: 160px; height: 160px; object-fit: contain; margin: 12px auto 16px; opacity: 0.9; }
.cta { display: flex; justify-content: center; gap: 12px; margin-top: 16px; }
.showcase { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px,1fr)); gap: 12px; margin-top: 16px; }
.showcase img { width: 100%; height: 240px; object-fit: cover; border-radius: 12px; border: 1px solid rgba(255,255,255,0.08); }
</style>


