<template>
  <div class="page">
    <div class="container">
      <div class="header">
        <div>
          <h1 class="title">全球佈局</h1>
          <p class="sub">點擊地圖上的標記，或使用右側下拉前往類別</p>
        </div>
        <div class="actions">
          <el-select v-model="category" class="category" placeholder="前往類別" @change="goCategory">
            <el-option label="土地" value="land" />
            <el-option label="太空艙" value="cabins" />
          </el-select>
        </div>
      </div>
      <div class="map-wrap">
        <img class="world" src="https://upload.wikimedia.org/wikipedia/commons/8/80/World_map_-_low_resolution.svg" alt="world map" />
        <!-- Taiwan marker -->
        <button class="marker tw" @click="goRegion('TW')">台灣</button>
        <!-- Malaysia marker -->
        <button class="marker my" @click="goRegion('MY')">馬來西亞</button>
        <!-- Japan marker -->
        <button class="marker jp" @click="goRegion('JP')">日本</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ref } from 'vue'
const router = useRouter()
const category = ref<'land' | 'cabins' | ''>('')
const goRegion = (code: 'TW' | 'MY' | 'JP') => {
  router.push({ path: '/land', query: { region: code } })
}
const goCategory = (val: 'land' | 'cabins') => {
  if (val === 'land') router.push('/land')
  else router.push('/space-cabins')
}
</script>

<style scoped>
.page { padding: 32px 0; }
.container { max-width: 1200px; margin: 0 auto; padding: 0 2rem; }
.header { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom: 16px; }
.title { color:#fff; font-weight:800; font-size:28px; margin:0; }
.sub { color:#b8c5d3; }
.actions { display:flex; align-items:center; gap:8px; }
.category { width: 160px; }
.map-wrap { position: relative; width: 100%; aspect-ratio: 16/9; background:#0b1217; border:1px solid rgba(255,255,255,.08); border-radius:16px; overflow:hidden; }
.world { width:100%; height:100%; object-fit: cover; opacity:.9; filter: saturate(1.05) contrast(1.05); }
.marker { position:absolute; transform: translate(-50%, -50%); padding:6px 10px; border-radius: 999px; border:1px solid rgba(100,255,218,.5); background: rgba(100,255,218,.15); color:#64ffda; cursor: pointer; backdrop-filter: blur(4px); }
.marker:hover { background: rgba(100,255,218,.25); }
/* Rough positions */
.marker.tw { left: 82%; top: 46%; }
.marker.my { left: 77%; top: 56%; }
.marker.jp { left: 86%; top: 41%; }
@media (max-width: 768px){ .marker { font-size:12px; } }
</style>


