<template>
  <el-select
    v-model="selectedLanguage"
    @change="handleLanguageChange"
    class="language-select"
    size="small"
  >
    <el-option v-for="lang in languages" :key="lang.code" :label="lang.name" :value="lang.code" />
  </el-select>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'

const { locale, availableLocales } = useI18n()

const languages = [
  { code: 'zh-CN', name: '中文' },
  { code: 'en-US', name: 'English' },
  { code: 'ja-JP', name: '日本語' },
  { code: 'ko-KR', name: '한국어' },
  { code: 'es-ES', name: 'Español' },
]

const selectedLanguage = computed({
  get: () => locale.value,
  set: (value) => {
    locale.value = value
  },
})

const handleLanguageChange = (value: string) => {
  if (availableLocales.includes(value)) {
    locale.value = value
    localStorage.setItem('preferred-language', value)
    document.documentElement.lang = value
  }
}

onMounted(() => {
  const savedLanguage = localStorage.getItem('preferred-language')
  if (savedLanguage && availableLocales.includes(savedLanguage)) {
    locale.value = savedLanguage
    document.documentElement.lang = savedLanguage
  }
})
</script>

<style scoped>
.language-select {
  width: 100px; /* 移除國旗後可以縮小寬度 */
  min-width: 80px;
}

:deep(.el-input__wrapper) {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}

:deep(.el-input__inner) {
  font-size: 0.875rem;
  color: #ffffff;
}

:deep(.el-select__placeholder) {
  color: #8892b0;
}
</style>
