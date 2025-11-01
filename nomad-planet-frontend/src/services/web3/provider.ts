import { BrowserProvider, Contract, JsonRpcProvider } from 'ethers'
import type { Signer, Provider } from 'ethers'
import { getContractAddresses, getNetworkConfig } from '@/config/contracts'
import { CONTRACT_ABIS } from '@/config/abis'
import type { ChainId } from '@/types/web3'

let provider: BrowserProvider | JsonRpcProvider | null = null
let signer: Signer | null = null
let userAddress: string = ''

/**
 * 初始化 Web3 Provider
 */
export async function initProvider(): Promise<BrowserProvider> {
  if (typeof window.ethereum === 'undefined') {
    throw new Error('請先安裝 MetaMask')
  }

  provider = new BrowserProvider(window.ethereum)
  return provider
}

/**
 * 連接錢包
 */
export async function connectWallet(): Promise<string> {
  if (!provider) {
    provider = await initProvider()
  }

  // 請求帳戶訪問
  const accounts = await provider.listAccounts()

  if (accounts.length === 0) {
    // 請求連接
    await window.ethereum.request({ method: 'eth_requestAccounts' })
    const newAccounts = await provider.listAccounts()
    if (newAccounts.length === 0) {
      throw new Error('未授權連接錢包')
    }
  }

  signer = await provider.getSigner()
  userAddress = await signer.getAddress()

  return userAddress
}

/**
 * 斷開連接
 */
export function disconnectWallet() {
  signer = null
  userAddress = ''
  provider = null
}

/**
 * 獲取當前 Provider
 */
export function getProvider(): Provider | null {
  return provider
}

/**
 * 獲取當前 Signer
 */
export function getSigner(): Signer | null {
  return signer
}

/**
 * 獲取當前用戶地址
 */
export function getUserAddress(): string {
  return userAddress
}

/**
 * 檢查網絡
 */
export async function checkNetwork(requiredChainId: number): Promise<boolean> {
  if (!provider) {
    provider = await initProvider()
  }

  const network = await provider.getNetwork()
  const chainId = Number(network.chainId)

  return chainId === requiredChainId
}

/**
 * 切換網絡
 */
export async function switchNetwork(
  chainId: number,
  chainName: string,
  rpcUrl: string,
): Promise<void> {
  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: `0x${chainId.toString(16)}` }],
    })
  } catch (switchError: any) {
    // 網絡不存在，需要添加
    if (switchError.code === 4902) {
      const networkConfig = getNetworkConfig()
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [
          {
            chainId: `0x${chainId.toString(16)}`,
            chainName: chainName,
            nativeCurrency: {
              name: 'Ether',
              symbol: 'ETH',
              decimals: 18,
            },
            rpcUrls: [rpcUrl],
            blockExplorerUrls: networkConfig.blockExplorer ? [networkConfig.blockExplorer] : [],
          },
        ],
      })
    } else {
      throw switchError
    }
  }
}

/**
 * 獲取合約實例
 */
export function getContract(contractName: keyof typeof CONTRACT_ABIS): Contract | null {
  if (!signer) {
    console.error('Signer not initialized')
    return null
  }

  const addresses = getContractAddresses()
  const address = addresses[contractName]
  const abi = CONTRACT_ABIS[contractName]

  if (!address) {
    console.error(`Contract address not found for ${contractName}`)
    return null
  }

  return new Contract(address, abi, signer)
}

/**
 * 獲取合約實例（只讀，不需要簽名）
 */
export function getReadOnlyContract(contractName: keyof typeof CONTRACT_ABIS): Contract | null {
  if (!provider) {
    console.error('Provider not initialized')
    return null
  }

  const addresses = getContractAddresses()
  const address = addresses[contractName]
  const abi = CONTRACT_ABIS[contractName]

  if (!address) {
    console.error(`Contract address not found for ${contractName}`)
    return null
  }

  return new Contract(address, abi, provider)
}

/**
 * 監聽帳戶變化
 */
export function onAccountsChanged(callback: (accounts: string[]) => void) {
  if (typeof window.ethereum === 'undefined') return

  window.ethereum.on('accountsChanged', callback)
}

/**
 * 監聽網絡變化
 */
export function onChainChanged(callback: (chainId: string) => void) {
  if (typeof window.ethereum === 'undefined') return

  window.ethereum.on('chainChanged', callback)
}

/**
 * 移除監聽器
 */
export function removeListeners() {
  if (typeof window.ethereum === 'undefined') return

  window.ethereum.removeAllListeners('accountsChanged')
  window.ethereum.removeAllListeners('chainChanged')
}

declare global {
  interface Window {
    ethereum: any
  }
}
