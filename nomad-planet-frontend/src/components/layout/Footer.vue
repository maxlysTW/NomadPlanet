<template>
  <footer class="footer">
    <div class="container">
      <div class="footer-content">
        <!-- Brand Section -->
        <div class="footer-brand">
          <div class="footer-logo">
            <img src="/logo2.png" alt="Nomad Planet" class="footer-logo-image" />
            <div class="footer-logo-text">
              <h3 class="brand-name">遊牧星球</h3>
              <p class="brand-tagline">Nomad Planet</p>
            </div>
          </div>
          <p class="brand-desc">{{ $t('footer.tagline') }}</p>
          <div class="social-links">
            <a href="#" class="social-link" aria-label="Twitter">
              <span class="social-icon">🐦</span>
            </a>
            <a href="#" class="social-link" aria-label="Discord">
              <span class="social-icon">💬</span>
            </a>
            <a href="#" class="social-link" aria-label="Telegram">
              <span class="social-icon">✈️</span>
            </a>
            <a href="#" class="social-link" aria-label="GitHub">
              <span class="social-icon">💻</span>
            </a>
          </div>
        </div>

        <!-- Quick Links -->
        <div class="footer-links">
          <h4 class="footer-heading">{{ $t('footer.product') }}</h4>
          <ul class="link-list">
            <li>
              <router-link to="/assets" class="link-item">{{ $t('nav.assets') }}</router-link>
            </li>
            <li>
              <router-link to="/portfolio" class="link-item">{{ $t('nav.portfolio') }}</router-link>
            </li>
            <li>
              <router-link to="/revenue" class="link-item">{{ $t('nav.revenue') }}</router-link>
            </li>
            <li>
              <router-link to="/trading" class="link-item">{{ $t('nav.trading') }}</router-link>
            </li>
          </ul>
        </div>

        <!-- Company Links -->
        <div class="footer-links">
          <h4 class="footer-heading">{{ $t('footer.company') }}</h4>
          <ul class="link-list">
            <li>
              <a href="#" class="link-item">{{ $t('footer.about') }}</a>
            </li>
            <li>
              <a href="#" class="link-item">{{ $t('footer.blog') }}</a>
            </li>
            <li>
              <a href="#" class="link-item">{{ $t('footer.careers') }}</a>
            </li>
            <li>
              <router-link to="/governance" class="link-item">{{
                $t('nav.governance')
              }}</router-link>
            </li>
          </ul>
        </div>

        <!-- Support Links -->
        <div class="footer-links">
          <h4 class="footer-heading">{{ $t('footer.support') }}</h4>
          <ul class="link-list">
            <li>
              <a href="#" class="link-item">{{ $t('footer.help') }}</a>
            </li>
            <li>
              <a href="#" class="link-item">{{ $t('footer.docs') }}</a>
            </li>
            <li>
              <a href="#" class="link-item">{{ $t('footer.terms') }}</a>
            </li>
            <li>
              <a href="#" class="link-item">{{ $t('footer.privacy') }}</a>
            </li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <div class="footer-copyright">
          <p>&copy; {{ currentYear }} 遊牧星球 Nomad Planet. {{ $t('footer.rights') }}</p>
        </div>
        <div class="footer-badges">
          <span class="badge">🚀 Built on Ethereum</span>
          <span class="badge">🔒 Non-Custodial</span>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const currentYear = computed(() => new Date().getFullYear())
</script>

<style scoped>
.footer {
  background: #1a2332;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding: 4rem 0 2rem;
  margin-top: 4rem;
}

.footer-content {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  gap: 3rem;
  margin-bottom: 3rem;
}

.footer-brand {
  max-width: 300px;
}

.footer-logo {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.footer-logo-image {
  width: 50px;
  height: 50px;
  object-fit: contain;
}

.footer-logo-text {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.brand-name {
  font-size: 1.5rem;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 0.25rem;
  line-height: 1.2;
}

.brand-tagline {
  font-size: 0.875rem;
  color: #8892b0;
  line-height: 1;
}

.brand-desc {
  color: #b8c5d3;
  line-height: 1.6;
  margin-bottom: 1.5rem;
}

.social-links {
  display: flex;
  gap: 1rem;
}

.social-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  transition: all 0.3s ease;
}

.social-link:hover {
  background: rgba(100, 255, 218, 0.1);
  border-color: rgba(100, 255, 218, 0.3);
  transform: translateY(-2px);
}

.social-icon {
  font-size: 1.25rem;
}

.footer-links {
  display: flex;
  flex-direction: column;
}

.footer-heading {
  font-size: 1rem;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 1rem;
}

.link-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.link-list li {
  margin-bottom: 0.75rem;
}

.link-item {
  color: #b8c5d3;
  text-decoration: none;
  font-size: 0.9375rem;
  transition: all 0.2s ease;
}

.link-item:hover {
  color: #64ffda;
  padding-left: 4px;
}

.footer-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 2rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.footer-copyright {
  color: #8892b0;
  font-size: 0.875rem;
}

.footer-badges {
  display: flex;
  gap: 1rem;
}

.badge {
  padding: 0.5rem 1rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  font-size: 0.75rem;
  color: #b8c5d3;
}

/* Responsive */
@media (max-width: 1024px) {
  .footer-content {
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
  }
}

@media (max-width: 768px) {
  .footer-content {
    grid-template-columns: 1fr;
    gap: 2rem;
  }

  .footer-bottom {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }

  .footer-badges {
    flex-wrap: wrap;
    justify-content: center;
  }
}
</style>
