<template>
  <div class="page">
    <div class="container">
      <div class="layout">
        <aside class="sidebar">
          <div class="sidebar-header">{{ $t('cabins.filterTitle') }}</div>
          <el-menu
            class="menu"
            :default-openeds="['type', 'deck']"
            :unique-opened="false"
            background-color="transparent"
            text-color="#b8c5d3"
            active-text-color="#64ffda"
          >
            <el-sub-menu index="type">
              <template #title>
                <span>{{ $t('cabins.filterType') }}</span>
              </template>
              <el-menu-item index="type-all" @click="selectFilter('type', 'all')"
                >{{ $t('common.all') }}</el-menu-item
              >
              <el-menu-item index="type-standard" @click="selectFilter('type', 'standard')"
                >{{ $t('cabins.typeStandard') }}</el-menu-item
              >
              <el-menu-item index="type-premium" @click="selectFilter('type', 'premium')"
                >{{ $t('cabins.typePremium') }}</el-menu-item
              >
              <el-menu-item index="type-lab" @click="selectFilter('type', 'lab')"
                >{{ $t('cabins.typeLab') }}</el-menu-item
              >
            </el-sub-menu>

            <el-sub-menu index="deck">
              <template #title>
                <span>{{ $t('cabins.filterDeck') }}</span>
              </template>
              <el-menu-item index="deck-a" @click="selectFilter('deck', 'A')">{{ $t('cabins.deckA') }}</el-menu-item>
              <el-menu-item index="deck-b" @click="selectFilter('deck', 'B')">{{ $t('cabins.deckB') }}</el-menu-item>
              <el-menu-item index="deck-c" @click="selectFilter('deck', 'C')">{{ $t('cabins.deckC') }}</el-menu-item>
            </el-sub-menu>

            <el-sub-menu index="status">
              <template #title>
                <span>{{ $t('cabins.filterStatus') }}</span>
              </template>
              <el-menu-item index="status-all" @click="selectFilter('status', 'all')"
                >{{ $t('common.all') }}</el-menu-item
              >
              <el-menu-item index="status-available" @click="selectFilter('status', 'available')"
                >{{ $t('cabins.statusAvailable') }}</el-menu-item
              >
              <el-menu-item index="status-coming" @click="selectFilter('status', 'coming')"
                >{{ $t('cabins.statusComing') }}</el-menu-item
              >
            </el-sub-menu>
          </el-menu>
        </aside>

        <main class="content">
          <div class="content-header">
            <h1 class="title">{{ $t('cabins.title') }}</h1>
            <div class="actions">
              <el-input
                v-model="searchText"
                :placeholder="$t('cabins.searchPlaceholder')"
                clearable
                class="search"
              />
              <el-select v-model="sortKey" :placeholder="$t('cabins.sortPlaceholder')" class="sort">
                <el-option :label="$t('cabins.sortNewest')" value="newest" />
                <el-option :label="$t('cabins.sortNameAsc')" value="name_asc" />
                <el-option :label="$t('cabins.sortNameDesc')" value="name_desc" />
              </el-select>
            </div>
          </div>

          <div class="grid">
            <div
              v-for="item in filteredItems"
              :key="item.id"
              class="card"
              @click="openPreview(item)"
            >
              <div class="thumb">
                <template v-if="item.mediaType === 'video'">
                  <video
                    :src="item.src"
                    :poster="item.poster || ''"
                    muted
                    loop
                    playsinline
                    preload="metadata"
                  ></video>
                </template>
                <template v-else>
                  <img :src="item.src" :alt="item.name" />
                </template>
              </div>
              <div class="meta">
                <div class="name">{{ item.name }}</div>
                <div class="tags">
                  <span class="tag">{{ item.typeLabel }}</span>
                  <span class="tag">{{ $t('cabins.deckLabel') }} {{ item.deck }}</span>
                  <span v-if="item.mediaType === 'video'" class="tag">{{ $t('cabins.videoTag') }}</span>
                </div>
              </div>
            </div>
          </div>

          <div v-if="filteredItems.length === 0" class="empty">
            <div class="empty-title">{{ $t('cabins.emptyTitle') }}</div>
            <div class="empty-sub">{{ $t('cabins.emptySub') }}</div>
          </div>
        </main>
      </div>
    </div>
    <!-- 預覽視窗 -->
    <el-dialog
      v-model="previewVisible"
      width="80%"
      top="5vh"
      :show-close="true"
      :destroy-on-close="true"
    >
      <template #title>
        <span>{{ previewItem?.name || $t('cabins.preview') }}</span>
      </template>
      <div class="preview-body" v-if="previewItem">
        <template v-if="previewItem.mediaType === 'video'">
          <video
            :src="previewItem.src"
            controls
            autoplay
            playsinline
            style="width: 100%; height: auto"
          ></video>
        </template>
        <template v-else>
          <img
            :src="previewItem.src"
            :alt="previewItem.name"
            style="width: 100%; height: auto; display: block"
          />
        </template>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

type CabinItem = {
  id: string
  name: string
  type: 'standard' | 'premium' | 'lab'
  deck: 'A' | 'B' | 'C'
  status: 'available' | 'coming'
  mediaType: 'image' | 'video'
  src: string
  poster?: string
}

const filters = reactive({
  type: 'all' as 'all' | CabinItem['type'],
  deck: 'all' as 'all' | CabinItem['deck'],
  status: 'all' as 'all' | CabinItem['status'],
})

const searchText = ref('')
const sortKey = ref<'newest' | 'name_asc' | 'name_desc'>('newest')

// 先放示意資料與占位圖 + 你上傳的 NFT 太空艙圖像
const items = ref<CabinItem[]>([
  {
    id: 'nft-img-a',
    name: 'NFT Image A',
    type: 'standard',
    deck: 'A',
    status: 'available',
    mediaType: 'image',
    src: '/NFT 太空艙圖像/NFT Gemini_Generated_Image_csjj6kcsjj6kcsjj.png',
  },
  {
    id: 'nft-img-b',
    name: 'NFT Image B',
    type: 'premium',
    deck: 'B',
    status: 'available',
    mediaType: 'image',
    src: '/NFT 太空艙圖像/NFT Gemini_Generated_Image_tr0bpztr0bpztr0b.png',
  },
  {
    id: 'nft-img-c',
    name: 'NFT Image C',
    type: 'lab',
    deck: 'C',
    status: 'available',
    mediaType: 'image',
    src: '/NFT 太空艙圖像/NFT - Gemini_Generated_Image_ie7fi4ie7fi4ie7f.png',
  },
  {
    id: 'nft-vid-a',
    name: 'NFT Video A',
    type: 'standard',
    deck: 'A',
    status: 'available',
    mediaType: 'video',
    src: '/NFT 太空艙圖像/NFT visdeo grok-video-9246beb7-22de-4cb9-9b34-c2c41406085f.mp4',
  },
  {
    id: 'nft-vid-b',
    name: 'NFT Video B',
    type: 'premium',
    deck: 'B',
    status: 'available',
    mediaType: 'video',
    src: '/NFT 太空艙圖像/NFT video grok-video-6b73d42f-b731-4623-9b14-352f0034f52c.mp4',
  },
])

const selectFilter = (key: 'type' | 'deck' | 'status', value: string) => {
  // @ts-expect-error 簡化處理 all 類型
  filters[key] = value
}

const filteredItems = computed(() => {
  let list = items.value

  if (filters.type !== 'all') {
    list = list.filter((i) => i.type === filters.type)
  }
  if (filters.deck !== 'all') {
    list = list.filter((i) => i.deck === filters.deck)
  }
  if (filters.status !== 'all') {
    list = list.filter((i) => i.status === filters.status)
  }
  if (searchText.value.trim()) {
    const q = searchText.value.trim().toLowerCase()
    list = list.filter((i) => i.name.toLowerCase().includes(q))
  }

  if (sortKey.value === 'name_asc') {
    list = [...list].sort((a, b) => a.name.localeCompare(b.name))
  } else if (sortKey.value === 'name_desc') {
    list = [...list].sort((a, b) => b.name.localeCompare(a.name))
  }

  return list.map((i) => ({
    ...i,
    typeLabel:
      i.type === 'standard'
        ? t('cabins.typeStandard')
        : i.type === 'premium'
          ? t('cabins.typePremium')
          : t('cabins.typeLab'),
  }))
})

const previewVisible = ref(false)
const previewItem = ref<ReturnType<(typeof filteredItems)['value']>[number] | null>(null)

const openPreview = (item: ReturnType<(typeof filteredItems)['value']>[number]) => {
  previewItem.value = item
  previewVisible.value = true
}
</script>

<style scoped>
.page {
  padding: 32px 0;
}

.container {
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 2rem;
}

.layout {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 24px;
}

@media (max-width: 1024px) {
  .layout {
    grid-template-columns: 1fr;
  }

  .sidebar {
    position: sticky;
    top: 68px;
    z-index: 10;
    background: rgba(15, 20, 25, 0.95);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 12px;
  }
}

.sidebar {
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.03);
  height: fit-content;
}

.sidebar-header {
  font-weight: 600;
  color: #ffffff;
  padding: 8px 12px 12px 12px;
}

.menu :deep(.el-sub-menu__title) {
  border-radius: 8px;
}

.menu :deep(.el-menu-item) {
  border-radius: 8px;
}

.content {
  min-height: 60vh;
}

.content-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.title {
  font-size: 20px;
  font-weight: 700;
  color: #ffffff;
}

.actions {
  display: flex;
  gap: 8px;
}

.search {
  width: 260px;
}

.sort {
  width: 160px;
}

@media (max-width: 640px) {
  .actions {
    width: 100%;
  }
  .search {
    width: 100%;
  }
  .sort {
    display: none;
  }
}

.grid {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 16px;
}

@media (max-width: 1280px) {
  .grid {
    grid-template-columns: repeat(9, 1fr);
  }
}

@media (max-width: 1024px) {
  .grid {
    grid-template-columns: repeat(8, 1fr);
  }
}

@media (max-width: 768px) {
  .grid {
    grid-template-columns: repeat(6, 1fr);
  }
}

@media (max-width: 640px) {
  .grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

.card {
  grid-column: span 4;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 14px;
  overflow: hidden;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.25);
}

.thumb {
  position: relative;
  aspect-ratio: 4 / 3;
  background: #0f1419;
}

.thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.thumb video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.meta {
  padding: 10px 12px 12px 12px;
}

.name {
  color: #ffffff;
  font-weight: 600;
}

.tags {
  margin-top: 6px;
  display: flex;
  gap: 6px;
}

.tag {
  font-size: 12px;
  color: #64ffda;
  background: rgba(100, 255, 218, 0.12);
  border: 1px solid rgba(100, 255, 218, 0.24);
  padding: 2px 6px;
  border-radius: 999px;
}

.empty {
  text-align: center;
  color: #8892b0;
  padding: 48px 0;
}

.empty-title {
  color: #ffffff;
  font-weight: 600;
  margin-bottom: 6px;
}
</style>
