import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  initProvider,
  connectWallet,
  disconnectWallet,
  getProvider,
  getSigner,
  getUserAddress,
  checkNetwork,
  switchNetwork as switchNetworkUtil,
  onAccountsChanged,
  onChainChanged,
  removeListeners,
} from '@/services/web3/provider'
import { getNetworkConfig } from '@/config/contracts'
import type { Web3State } from '@/types/web3'

export const useWeb3Store = defineStore('web3', () => {
  // State
  const provider = ref<Web3State['provider']>(null)
  const signer = ref<Web3State['signer']>(null)
  const userAddress = ref('')
  const chainId = ref(0)
  const isConnected = ref(false)
  const isConnecting = ref(false)
  const error = ref<string | null>(null)
  const isSelfVerified = ref(false)
  const selfSessionId = ref<string | null>(null)

  // Getters
  const isCorrectNetwork = computed(() => {
    const networkConfig = getNetworkConfig()
    return chainId.value === networkConfig.chainId
  })

  const shortAddress = computed(() => {
    if (!userAddress.value) return ''
    return `${userAddress.value.slice(0, 6)}...${userAddress.value.slice(-4)}`
  })

  // Actions
  async function connect() {
    try {
      isConnecting.value = true
      error.value = null

      // 初始化 Provider
      await initProvider()

      // 連接錢包
      const address = await connectWallet()

      // 獲取當前狀態
      const currentProvider = getProvider()
      const currentSigner = getSigner()

      if (!currentProvider || !currentSigner) {
        throw new Error('無法獲取 Provider 或 Signer')
      }

      // 獲取網絡信息
      const network = await currentProvider.getNetwork()
      const currentChainId = Number(network.chainId)

      // 檢查網絡
      const networkConfig = getNetworkConfig()
      if (currentChainId !== networkConfig.chainId) {
        await switchToCorrectNetwork()
      }

      // 更新狀態
      provider.value = currentProvider
      signer.value = currentSigner
      userAddress.value = address
      chainId.value = currentChainId
      isConnected.value = true

      // 設置監聽器
      setupListeners()

      return address
    } catch (err: any) {
      error.value = err.message || '連接失敗'
      console.error('Web3 connection error:', err)
      throw err
    } finally {
      isConnecting.value = false
    }
  }

  async function disconnect() {
    removeListeners()
    disconnectWallet()

    provider.value = null
    signer.value = null
    userAddress.value = ''
    chainId.value = 0
    isConnected.value = false
    error.value = null
    isSelfVerified.value = false
    selfSessionId.value = null
  }

  async function switchToCorrectNetwork() {
    try {
      const networkConfig = getNetworkConfig()
      await switchNetworkUtil(networkConfig.chainId, networkConfig.name, networkConfig.rpcUrl)

      // 更新 chainId
      const currentProvider = getProvider()
      if (currentProvider) {
        const network = await currentProvider.getNetwork()
        chainId.value = Number(network.chainId)
      }
    } catch (err: any) {
      error.value = `網絡切換失敗: ${err.message}`
      throw err
    }
  }

  function setupListeners() {
    // 監聽帳戶變化
    onAccountsChanged(async (accounts: string[]) => {
      if (accounts.length === 0) {
        // 用戶斷開連接
        await disconnect()
      } else {
        // 更新地址
        userAddress.value = accounts[0]
      }
    })

    // 監聽網絡變化
    onChainChanged(async (chainIdHex: string) => {
      const newChainId = parseInt(chainIdHex, 16)
      chainId.value = newChainId

      const networkConfig = getNetworkConfig()
      if (newChainId !== networkConfig.chainId) {
        error.value = `請切換到 ${networkConfig.name}`
      } else {
        error.value = null
      }
    })
  }

  async function checkConnection() {
    try {
      const provider = getProvider()
      if (!provider) return false

      const address = getUserAddress()
      if (!address) return false

      const network = await provider.getNetwork()
      const currentChainId = Number(network.chainId)

      provider.value = provider
      userAddress.value = address
      chainId.value = currentChainId
      isConnected.value = true

      // 恢復驗證狀態
      const savedVerified = localStorage.getItem('self_verified')
      const savedSessionId = localStorage.getItem('self_sessionId')
      if (savedVerified === 'true' && savedSessionId) {
        isSelfVerified.value = true
        selfSessionId.value = savedSessionId
      }

      return true
    } catch (err) {
      console.error('Check connection error:', err)
      return false
    }
  }

  return {
    // State
    provider,
    signer,
    userAddress,
    chainId,
    isConnected,
    isConnecting,
    error,
    isSelfVerified,
    selfSessionId,

    // Getters
    isCorrectNetwork,
    shortAddress,

    // Actions
    connect,
    disconnect,
    switchToCorrectNetwork,
    checkConnection,
  }
})
