import { ref, computed } from 'vue'
import { BrowserProvider, getAddress } from 'ethers'
import { MULTICHAIN_CONFIG, pickNetworkByChainId, type NetworkKey } from '@/config/multichain'

const providerRef = ref<BrowserProvider | null>(null)
const signerRef = ref<any | null>(null)
const addressRef = ref<string>('')
const chainIdRef = ref<number>(0)
const networkKeyRef = ref<NetworkKey>('arbitrumSepolia')

export function useWallet() {
  const isConnected = computed(() => !!addressRef.value)

  async function connect() {
    if (typeof window === 'undefined' || !(window as any).ethereum) {
      throw new Error('請安裝 MetaMask')
    }
    const ethereum = (window as any).ethereum
    const accounts = (await ethereum.request({ method: 'eth_requestAccounts' })) as string[]
    if (!accounts || accounts.length === 0 || !accounts[0]) {
      throw new Error('未取得錢包帳戶')
    }
    providerRef.value = new BrowserProvider(ethereum)
    signerRef.value = await providerRef.value.getSigner()
    addressRef.value = getAddress(accounts[0])
    const network = await providerRef.value.getNetwork()
    chainIdRef.value = Number(network.chainId as any)
    networkKeyRef.value = pickNetworkByChainId(chainIdRef.value)

    ethereum.removeAllListeners?.('accountsChanged')
    ethereum.removeAllListeners?.('chainChanged')
    ethereum.on('accountsChanged', () => window.location.reload())
    ethereum.on('chainChanged', () => window.location.reload())
  }

  async function disconnect() {
    providerRef.value = null
    signerRef.value = null
    addressRef.value = ''
    chainIdRef.value = 0
  }

  async function switchTo(target: NetworkKey) {
    const ethereum = (window as any).ethereum
    if (!ethereum) throw new Error('MetaMask 不可用')
    const cfg = MULTICHAIN_CONFIG[target]
    const hex = '0x' + cfg.chainId.toString(16)
    try {
      await ethereum.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: hex }] })
    } catch (err: any) {
      if (err?.code === 4902) {
        await ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: hex,
              chainName: cfg.name,
              rpcUrls: cfg.rpcUrls || [],
              nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
              blockExplorerUrls: cfg.blockExplorerUrls || [],
            },
          ],
        })
      } else {
        throw err
      }
    }
  }

  return {
    connect,
    disconnect,
    switchTo,
    isConnected,
    provider: providerRef,
    signer: signerRef,
    address: addressRef,
    chainId: chainIdRef,
    networkKey: networkKeyRef,
  }
}
