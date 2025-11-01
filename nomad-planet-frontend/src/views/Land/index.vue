<template>
  <div class="page">
    <div class="container">
      <div class="layout">
        <aside class="sidebar">
          <div class="sidebar-header">土地分類</div>
          <el-menu
            class="menu"
            :default-openeds="['village', 'region']"
            background-color="transparent"
            text-color="#b8c5d3"
            active-text-color="#64ffda"
          >
            <el-sub-menu index="village">
              <template #title>
                <span>村落</span>
              </template>
              <el-menu-item index="v1" @click="selectFilter('village','1')">村一</el-menu-item>
              <el-menu-item index="v2" @click="selectFilter('village','2')">村二</el-menu-item>
              <el-menu-item index="v3" @click="selectFilter('village','3')">村三</el-menu-item>
              <el-menu-item index="vall" @click="selectFilter('village','all')">全部</el-menu-item>
            </el-sub-menu>

            <el-sub-menu index="region">
              <template #title>
                <span>區域</span>
              </template>
              <el-menu-item index="tw" @click="selectFilter('region','TW')">台灣</el-menu-item>
              <el-menu-item index="my" @click="selectFilter('region','MY')">馬來西亞</el-menu-item>
              <el-menu-item index="jp" @click="selectFilter('region','JP')">日本</el-menu-item>
              <el-menu-item index="rall" @click="selectFilter('region','all')">全部</el-menu-item>
            </el-sub-menu>
          </el-menu>
        </aside>

        <main class="content">
          <div class="content-header">
            <h1 class="title">土地圖庫</h1>
            <div class="actions">
              <el-input v-model="searchText" placeholder="搜尋土地名稱或編號" clearable class="search" />
              <el-select v-model="sortKey" placeholder="排序" class="sort">
                <el-option label="最新上傳" value="newest" />
                <el-option label="名稱 A→Z" value="name_asc" />
                <el-option label="名稱 Z→A" value="name_desc" />
              </el-select>
            </div>
          </div>

          <div class="grid">
            <div v-for="item in filteredItems" :key="item.id" class="card">
              <div class="thumb">
                <template v-if="item.mediaType === 'video'">
                  <video :src="item.src" :poster="item.poster || ''" muted loop playsinline preload="metadata"></video>
                </template>
                <template v-else>
                  <img :src="item.src" :alt="item.name" />
                </template>
              </div>
              <div class="meta">
                <div class="name">{{ item.name }}</div>
                <div class="tags">
                  <span class="tag">村{{ item.village }}</span>
                  <span class="tag">{{ item.region === 'TW' ? '台灣' : '馬來西亞' }}</span>
                </div>
              </div>
            </div>
          </div>

          <div v-if="filteredItems.length === 0" class="empty">
            <div class="empty-title">尚無符合的土地</div>
            <div class="empty-sub">上傳圖片或影片後將顯示於此處</div>
          </div>
        </main>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

type LandItem = {
  id: string
  name: string
  village: '1' | '2' | '3'
  region: 'TW' | 'MY' | 'JP'
  mediaType: 'image' | 'video'
  src: string
  poster?: string
}

const route = useRoute()

const filters = reactive({
  village: 'all' as 'all' | LandItem['village'],
  region: 'all' as 'all' | LandItem['region'],
})

const searchText = ref('')
const sortKey = ref<'newest' | 'name_asc' | 'name_desc'>('newest')

const items = ref<LandItem[]>([
  { id: 'tw-1', name: '台灣 村一 A-01', village: '1', region: 'TW', mediaType: 'image', src: '/cabins/太空艙 村 1f081c69-719c-4fac-87fa-4d69ad580417.jpg' },
  { id: 'tw-2', name: '台灣 村二 B-02', village: '2', region: 'TW', mediaType: 'video', src: '/cabins/cabins01.mp4', poster: '/cabins/image拷貝4.jpg' },
  { id: 'my-1', name: '馬來西亞 村三 C-03', village: '3', region: 'MY', mediaType: 'video', src: '/cabins/cabins02.mp4', poster: '/cabins/image拷貝4.jpg' },
  { id: 'jp-1', name: '日本 村一 D-01', village: '1', region: 'JP', mediaType: 'image', src: '/cabins/image拷貝4.jpg' },
])

onMounted(() => {
  const region = (route.query.region as string | undefined)?.toUpperCase()
  if (region === 'TW' || region === 'MY' || region === 'JP') filters.region = region
})

const selectFilter = (key: 'village' | 'region', value: string) => {
  // @ts-expect-error simplify
  filters[key] = value
}

const filteredItems = computed(() => {
  let list = items.value
  if (filters.village !== 'all') list = list.filter((i) => i.village === filters.village)
  if (filters.region !== 'all') list = list.filter((i) => i.region === filters.region)
  if (searchText.value.trim()) {
    const q = searchText.value.trim().toLowerCase()
    list = list.filter((i) => i.name.toLowerCase().includes(q))
  }
  if (sortKey.value === 'name_asc') list = [...list].sort((a, b) => a.name.localeCompare(b.name))
  if (sortKey.value === 'name_desc') list = [...list].sort((a, b) => b.name.localeCompare(a.name))
  return list
})
</script>

<style scoped>
.page { padding: 32px 0; }
.container { max-width: 1440px; margin: 0 auto; padding: 0 2rem; }
.layout { display: grid; grid-template-columns: 280px 1fr; gap: 24px; }
@media (max-width: 1024px) { .layout { grid-template-columns: 1fr; } }
.sidebar { border: 1px solid rgba(255,255,255,.08); border-radius:16px; padding:12px; background: rgba(255,255,255,.03); height:fit-content; }
.sidebar-header { font-weight:600; color:#fff; padding:8px 12px 12px; }
.content { min-height: 60vh; }
.content-header { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:16px; }
.title { font-size:20px; font-weight:700; color:#fff; }
.actions { display:flex; gap:8px; }
.search { width:260px; }
.sort { width:160px; }
.grid { display:grid; grid-template-columns: repeat(12,1fr); gap:16px; }
@media (max-width:1280px){ .grid{ grid-template-columns:repeat(9,1fr);} }
@media (max-width:1024px){ .grid{ grid-template-columns:repeat(8,1fr);} }
@media (max-width:768px){ .grid{ grid-template-columns:repeat(6,1fr);} }
@media (max-width:640px){ .grid{ grid-template-columns:repeat(4,1fr);} }
.card { grid-column: span 4; background: rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.08); border-radius:14px; overflow:hidden; transition: transform .2s, box-shadow .2s; }
.card:hover { transform: translateY(-2px); box-shadow:0 12px 24px rgba(0,0,0,.25); }
.thumb { position:relative; aspect-ratio:4/3; background:#0f1419; }
.thumb img, .thumb video { width:100%; height:100%; object-fit:cover; display:block; }
.meta { padding: 10px 12px 12px; }
.name { color:#fff; font-weight:600; }
.tags { margin-top:6px; display:flex; gap:6px; }
.tag { font-size:12px; color:#64ffda; background: rgba(100,255,218,.12); border:1px solid rgba(100,255,218,.24); padding:2px 6px; border-radius:999px; }
.empty { text-align:center; color:#8892b0; padding:48px 0; }
.empty-title { color:#fff; font-weight:600; margin-bottom:6px; }
</style>


