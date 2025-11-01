import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

// Eager-load 高頻頁面，減少切換延遲
import Home from '@/views/Home/index.vue'
import Assets from '@/views/Assets/index.vue'
import Trading from '@/views/Trading/index.vue'
import Revenue from '@/views/Revenue/index.vue'
import Staking from '@/views/Staking/index.vue'
import Profile from '@/views/Profile/index.vue'
import Cabins from '@/views/Cabins/index.vue'
import Land from '@/views/Land/index.vue'
import MapView from '@/views/Map/index.vue'
import Admin from '@/views/Admin/index.vue'
import Fundraising from '@/views/Fundraising/index.vue'
import FixedSale from '@/views/FixedSale/index.vue'
import Borrowing from '@/views/Borrowing/index.vue'
import GovStaking from '@/views/GovStaking/index.vue'
import Partnership from '@/views/Partnership/index.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: {
      title: '首頁',
      requiresAuth: false,
    },
  },
  {
    path: '/assets',
    name: 'Assets',
    component: Assets,
    meta: {
      title: '資產市場',
      requiresAuth: false,
    },
  },
  {
    path: '/land',
    name: 'Land',
    component: Land,
    meta: { title: '土地圖庫', requiresAuth: false },
  },
  {
    path: '/space-cabins',
    name: 'SpaceCabins',
    component: Cabins,
    meta: { title: '太空艙圖庫', requiresAuth: false },
  },
  {
    path: '/map',
    name: 'Map',
    component: MapView,
    meta: { title: '全球佈局', requiresAuth: false },
  },
  {
    path: '/portfolio',
    name: 'Portfolio',
    component: () => import('@/views/Portfolio/index.vue'),
    meta: {
      title: '投資組合',
      requiresAuth: true,
      requiresKYC: true,
    },
  },
  {
    path: '/revenue',
    name: 'Revenue',
    component: Revenue,
    meta: {
      title: '收益中心',
      requiresAuth: true,
      requiresKYC: true,
    },
  },
  {
    path: '/governance',
    name: 'Governance',
    component: () => import('@/views/Governance/index.vue'),
    meta: {
      title: '治理中心',
      requiresAuth: true,
      requiresKYC: true,
    },
  },
  {
    path: '/trading',
    name: 'Trading',
    component: Trading,
    meta: {
      title: '二級市場',
      requiresAuth: true,
      requiresKYC: true,
    },
  },
  {
    path: '/admin',
    name: 'Admin',
    component: Admin,
    meta: { title: '管理後台', requiresAuth: true, requiresKYC: true },
  },
  {
    path: '/fundraising',
    name: 'Fundraising',
    component: Fundraising,
    meta: { title: 'SPOD 募資', requiresAuth: true, requiresKYC: true },
  },
  {
    path: '/fixed-sale',
    name: 'FixedSale',
    component: FixedSale,
    meta: { title: '固定價銷售', requiresAuth: true, requiresKYC: true },
  },
  {
    path: '/staking',
    name: 'Staking',
    component: Staking,
    meta: {
      title: '質押系統',
      requiresAuth: true,
      requiresKYC: true,
    },
  },
  {
    path: '/gov-staking',
    name: 'GovStaking',
    component: GovStaking,
    meta: { title: '治理代幣收益池', requiresAuth: true, requiresKYC: true },
  },
  {
    path: '/borrow',
    name: 'Borrow',
    component: Borrowing,
    meta: { title: '抵押借貸', requiresAuth: true, requiresKYC: true },
  },
  {
    path: '/partnership',
    name: 'Partnership',
    component: Partnership,
    meta: { title: '合作招商', requiresAuth: false },
  },
  {
    path: '/profile',
    name: 'Profile',
    component: Profile,
    meta: {
      title: '個人中心',
      requiresAuth: true,
    },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/Error/404.vue'),
    meta: {
      title: '頁面不存在',
    },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0, behavior: 'instant' } // 使用 instant 避免滾動動畫造成延遲
    }
  },
})

// 優化：路由切換時避免不必要的重新渲染
router.beforeEach((to, from, next) => {
  // 快速導航，不阻塞
  next()
})

// 根據路由 meta.title 動態更新頁面標題
router.afterEach((to) => {
  const baseTitle = '遊牧星球 | Nomad Planet'
  const pageTitle = (to.meta && (to.meta as any).title) as string | undefined
  document.title = pageTitle ? `${pageTitle} | 遊牧星球` : baseTitle

  // 確保每次換頁視覺與動畫狀態刷新
  try {
    const AOS = (window as any).AOS
    if (AOS && typeof AOS.refreshHard === 'function') {
      setTimeout(() => AOS.refreshHard(), 50)
    }
  } catch {}
})

export default router
