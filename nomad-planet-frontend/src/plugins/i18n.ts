import { createI18n } from 'vue-i18n'
import zhCN from '@/locales/zh-CN'
import enUS from '@/locales/en-US'
import jaJP from '@/locales/ja-JP'
import koKR from '@/locales/ko-KR'
import esES from '@/locales/es-ES'

const messages = {
  'zh-CN': zhCN,
  'en-US': enUS,
  'ja-JP': jaJP,
  'ko-KR': koKR,
  'es-ES': esES,
}

// 獲取保存的語言設置
const getStoredLocale = () => {
  const stored = localStorage.getItem('preferred-language')
  return stored && Object.keys(messages).includes(stored) ? stored : 'zh-CN'
}

const i18n = createI18n({
  legacy: false,
  locale: getStoredLocale(),
  fallbackLocale: 'en-US',
  messages,
  globalInjection: true,
  silentTranslationWarn: true,
  silentFallbackWarn: true,
  missingWarn: false,
  fallbackWarn: false,
})

export default i18n
