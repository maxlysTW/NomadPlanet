<template>
  <header class="header">
    <div class="container">
      <div class="header-content">
        <!-- Logo Section -->
        <div class="logo-section" @click="goToHome">
          <div class="logo-icon">
            <img src="/logo2.png" alt="Nomad Planet" class="logo-image" />
          </div>
          <div class="logo-text">
            <span class="brand-name">Nomad Planet</span>
            <span class="brand-tagline">RWA Platform</span>
          </div>
        </div>

        <!-- Desktop Navigation -->
        <nav class="nav-desktop" aria-label="Main navigation">
          <router-link to="/" class="nav-link" active-class="active" @mouseenter="prefetch('home')">
            {{ $t('nav.home') }}
          </router-link>
          <el-dropdown trigger="hover" placement="bottom" @visible-change="onNavDropdown">
            <div class="nav-link" @mouseenter="prefetch('map')">
              {{ $t('nav.gotoNomad') }}
              <el-icon class="dropdown-icon" style="margin-left: 4px"><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="$router.push('/map')">{{
                  $t('nav.map')
                }}</el-dropdown-item>
                <el-dropdown-item @click="$router.push('/land')">{{
                  $t('nav.land')
                }}</el-dropdown-item>
                <el-dropdown-item @click="$router.push('/space-cabins')">{{
                  $t('nav.cabins')
                }}</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <router-link
            to="/assets"
            class="nav-link"
            active-class="active"
            @mouseenter="prefetch('assets')"
          >
            {{ $t('nav.assets') }}
          </router-link>
          <router-link
            to="/portfolio"
            class="nav-link"
            active-class="active"
            @mouseenter="prefetch('portfolio')"
          >
            {{ $t('nav.portfolio') }}
          </router-link>
          <router-link
            to="/revenue"
            class="nav-link"
            active-class="active"
            @mouseenter="prefetch('revenue')"
          >
            {{ $t('nav.revenue') }}
          </router-link>
          <router-link
            to="/trading"
            class="nav-link"
            active-class="active"
            @mouseenter="prefetch('trading')"
          >
            {{ $t('nav.trading') }}
          </router-link>
          <router-link
            to="/staking"
            class="nav-link"
            active-class="active"
            @mouseenter="prefetch('staking')"
          >
            {{ $t('nav.staking') }}
          </router-link>
          <router-link
            to="/governance"
            class="nav-link"
            active-class="active"
            @mouseenter="prefetch('governance')"
          >
            {{ $t('nav.governance') }}
          </router-link>
        </nav>

        <!-- Right Side Actions -->
        <div class="header-actions">
          <!-- Language Switcher -->
          <div class="action-item">
            <LanguageSwitcher />
          </div>

          <!-- Wallet Connect -->
          <div v-if="!isConnected" class="action-item">
            <WalletConnect />
          </div>

          <!-- User Menu -->
          <div v-if="isConnected" class="user-menu-container">
            <el-dropdown trigger="click" placement="bottom-end">
              <div class="user-menu-trigger">
                <el-avatar
                  :size="32"
                  :src="`https://api.dicebear.com/7.x/initials/svg?seed=${userAddress}`"
                />
                <span class="user-address">{{ shortAddress }}</span>
                <el-icon class="dropdown-icon"><ArrowDown /></el-icon>
              </div>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item v-if="isAdmin" @click="$router.push('/admin')">
                    <el-icon><User /></el-icon>
                    Admin Console
                  </el-dropdown-item>
                  <el-dropdown-item @click="$router.push('/profile')">
                    <el-icon><User /></el-icon>
                    {{ $t('nav.profile') }}
                  </el-dropdown-item>
                  <el-dropdown-item divided @click="disconnectWallet">
                    <el-icon><SwitchButton /></el-icon>
                    {{ $t('wallet.disconnect') }}
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>

          <!-- Mobile Menu Button -->
          <div class="mobile-menu-btn" @click="toggleMobileMenu">
            <div class="hamburger" :class="{ active: mobileMenuOpen }">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      </div>

      <!-- Mobile Navigation -->
      <nav v-if="mobileMenuOpen" class="nav-mobile" aria-label="Mobile navigation">
        <router-link to="/" class="nav-link" @click="closeMobileMenu">{{
          $t('nav.home')
        }}</router-link>
        <router-link to="/map" class="nav-link" @click="closeMobileMenu">{{
          $t('nav.gotoNomad')
        }}</router-link>
        <router-link to="/assets" class="nav-link" @click="closeMobileMenu">{{
          $t('nav.assets')
        }}</router-link>
        <router-link to="/portfolio" class="nav-link" @click="closeMobileMenu">{{
          $t('nav.portfolio')
        }}</router-link>
        <router-link to="/revenue" class="nav-link" @click="closeMobileMenu">{{
          $t('nav.revenue')
        }}</router-link>
        <router-link to="/trading" class="nav-link" @click="closeMobileMenu">{{
          $t('nav.trading')
        }}</router-link>
        <router-link to="/staking" class="nav-link" @click="closeMobileMenu">{{
          $t('nav.staking')
        }}</router-link>
        <router-link to="/governance" class="nav-link" @click="closeMobileMenu">{{
          $t('nav.governance')
        }}</router-link>
      </nav>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useWeb3Store } from '@/stores/web3'
import { User, SwitchButton, ArrowDown } from '@element-plus/icons-vue'
import WalletConnect from '@/components/web3/WalletConnect.vue'
import LanguageSwitcher from '@/components/common/LanguageSwitcher.vue'
import { useContract } from '@/composables/useContract'

const { t } = useI18n()

const router = useRouter()
const route = useRoute()
const web3Store = useWeb3Store()

const mobileMenuOpen = ref(false)
const isAdmin = ref(false)

// 優化：減少重新計算，使用 route.path 來判斷 active
const isConnected = computed(() => web3Store.isConnected)
const userAddress = computed(() => web3Store.userAddress)
const shortAddress = computed(() => {
  if (!userAddress.value) return ''
  return `${userAddress.value.slice(0, 6)}...${userAddress.value.slice(-4)}`
})

const toggleMobileMenu = () => {
  mobileMenuOpen.value = !mobileMenuOpen.value
}

const closeMobileMenu = () => {
  mobileMenuOpen.value = false
}

const goToHome = () => {
  router.push('/')
}

const disconnectWallet = async () => {
  await web3Store.disconnect()
  closeMobileMenu()
}

const onNavDropdown = () => {}

// Role-aware admin visibility
const checkAdminRole = async () => {
  try {
    const registry = useContract('AssetRegistry721')
    if (!registry || !userAddress.value) {
      isAdmin.value = false
      return
    }
    const defaultRole = await registry.DEFAULT_ADMIN_ROLE()
    const has = await registry.hasRole(defaultRole, userAddress.value)
    isAdmin.value = !!has
  } catch {
    isAdmin.value = false
  }
}

watch(
  () => userAddress.value,
  () => checkAdminRole(),
  { immediate: true },
)
onMounted(() => checkAdminRole())

const formatAddress = (address: string | null) => {
  if (!address) return ''
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

// 懶載入頁面預抓取：滑過導覽先行下載 chunk
const prefetch = async (key: string) => {
  switch (key) {
    case 'portfolio':
      await import('@/views/Portfolio/index.vue')
      break
    case 'cabins':
      await import('@/views/Cabins/index.vue')
      break
    case 'land':
      await import('@/views/Land/index.vue')
      break
    case 'map':
      await import('@/views/Map/index.vue')
      break
    case 'governance':
      await import('@/views/Governance/index.vue')
      break
    case 'profile':
      await import('@/views/Profile/index.vue')
      break
    // 下列頁面已改為 eager，保留兜底以防回退
    case 'home':
      await import('@/views/Home/index.vue')
      break
    case 'assets':
      await import('@/views/Assets/index.vue')
      break
    case 'revenue':
      await import('@/views/Revenue/index.vue')
      break
    case 'trading':
      await import('@/views/Trading/index.vue')
      break
    case 'staking':
      await import('@/views/Staking/index.vue')
      break
  }
}
</script>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 1000;
  background: rgba(15, 20, 25, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
}

/* 擴大 Header 的容器寬度，讓左右留白減少 */
.container {
  max-width: 1440px;
  padding: 0 2rem;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 0;
  position: relative;
  gap: 1rem; /* 增加間距，防止元素擠壓 */
  flex-wrap: nowrap; /* 防止換行 */
}

/* Logo Section */
.logo-section {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  transition: opacity 0.2s ease;
  flex-shrink: 0; /* 防止 Logo 被壓縮 */
}

.logo-section:hover {
  opacity: 0.8;
}

.logo-icon {
  position: relative;
  width: 100px;
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.logo-text {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.brand-name {
  font-size: 1.125rem;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.2;
}

.brand-tagline {
  font-size: 0.75rem;
  color: #8892b0;
  line-height: 1;
}

/* Desktop Navigation */
.nav-desktop {
  display: none;
  gap: 0.5rem;
  flex: 1; /* 佔據剩餘空間 */
  justify-content: center; /* 居中對齊 */
  min-width: 0; /* 允許收縮 */
}

@media (min-width: 768px) {
  .nav-desktop {
    display: flex;
  }
}

.nav-link {
  position: relative;
  padding: 0.5rem 1rem;
  font-size: 0.9375rem;
  font-weight: 500;
  color: #8892b0;
  text-decoration: none;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.nav-link:hover {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.05);
}

.nav-link.active {
  color: #64ffda;
  background: rgba(100, 255, 218, 0.1);
}

/* Header Actions */
.header-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-shrink: 0; /* 防止收縮導致跑版 */
}

.action-item {
  display: flex;
  align-items: center;
  flex-shrink: 0; /* 防止收縮 */
}

/* User Menu */
.user-menu-container {
  display: none;
  flex-shrink: 0; /* 防止被壓縮 */
}

@media (min-width: 640px) {
  .user-menu-container {
    display: block;
  }
}

.user-menu-trigger {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: fit-content; /* 確保內容不被壓縮 */
  white-space: nowrap; /* 防止文字換行 */
}

.user-menu-trigger:hover {
  background: rgba(255, 255, 255, 0.1);
}

.user-address {
  font-size: 0.875rem;
  font-weight: 500;
  color: #ffffff;
}

.dropdown-icon {
  font-size: 0.875rem;
  color: #8892b0;
  transition: transform 0.2s ease;
}

.el-dropdown.is-open .dropdown-icon {
  transform: rotate(180deg);
}

/* Mobile Menu Button */
.mobile-menu-btn {
  display: block;
  cursor: pointer;
  padding: 0.5rem;
}

@media (min-width: 768px) {
  .mobile-menu-btn {
    display: none;
  }
}

.hamburger {
  width: 24px;
  height: 18px;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.hamburger span {
  display: block;
  height: 2px;
  width: 100%;
  background: #ffffff;
  border-radius: 2px;
  transition: all 0.3s ease;
}

.hamburger.active span:nth-child(1) {
  transform: rotate(45deg) translate(6px, 6px);
}

.hamburger.active span:nth-child(2) {
  opacity: 0;
}

.hamburger.active span:nth-child(3) {
  transform: rotate(-45deg) translate(6px, -6px);
}

/* Mobile Navigation */
.nav-mobile {
  display: block;
  padding: 1rem 0;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(15, 20, 25, 0.98);
}

@media (min-width: 768px) {
  .nav-mobile {
    display: none;
  }
}

.nav-mobile .nav-link {
  display: block;
  padding: 0.75rem 0;
  border-radius: 0;
}

.nav-mobile .nav-link.active {
  background: transparent;
  color: #64ffda;
}

/* Dropdown menu dark theme */
:deep(.el-dropdown-menu) {
  background: rgba(15, 20, 25, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}

:deep(.el-dropdown-menu__item) {
  color: #b8c5d3;
}

:deep(.el-dropdown-menu__item:hover) {
  background: rgba(100, 255, 218, 0.1);
  color: #64ffda;
}

/* Select dropdown dark theme */
:deep(.el-select) {
  --el-input-text-color: #ffffff;
  --el-input-bg-color: rgba(255, 255, 255, 0.05);
  --el-input-border-color: rgba(255, 255, 255, 0.1);
  --el-input-hover-border-color: rgba(255, 255, 255, 0.2);
  --el-select-input-color: #ffffff;
}

:deep(.el-input__wrapper) {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: none;
}

:deep(.el-input__wrapper.is-focus) {
  border-color: rgba(100, 255, 218, 0.5);
  box-shadow: 0 0 0 1px rgba(100, 255, 218, 0.3) inset;
}

:deep(.el-select__input) {
  color: #ffffff;
}

:deep(.el-select__placeholder) {
  color: #8892b0;
}

/* Select dropdown menu dark theme */
:deep(.el-select-dropdown) {
  background: rgba(15, 20, 25, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

:deep(.el-select-dropdown__item) {
  color: #b8c5d3;
}

:deep(.el-select-dropdown__item:hover) {
  background: rgba(100, 255, 218, 0.1);
  color: #64ffda;
}

:deep(.el-select-dropdown__item.selected) {
  background: rgba(100, 255, 218, 0.1);
  color: #64ffda;
}

/* Responsive adjustments */
@media (max-width: 640px) {
  .logo-text {
    display: none;
  }

  .brand-name {
    font-size: 1rem;
  }

  .brand-tagline {
    font-size: 0.7rem;
  }
}
</style>
