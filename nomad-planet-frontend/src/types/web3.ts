import type { Provider, Signer } from 'ethers'

export interface Web3State {
  provider: Provider | null
  signer: Signer | null
  userAddress: string
  chainId: number
  isConnected: boolean
  isConnecting: boolean
  error: string | null
}

export type ChainId = 421614 | 42161 // Arbitrum Sepolia | Arbitrum One

export interface NetworkConfig {
  name: string
  chainId: ChainId
  rpcUrl: string
  blockExplorer: string
}

export interface ContractAddresses {
  SPOD: string
  Treasury: string
  FundraisingSale: string
  RevenueSplitter: string
  AssetRegistry721: string
  VaultFactory: string
  BasicKYCGate: string
  FixedPriceFractionSale: string
  POOLS: {
    ETH: string
    SPOD: string
  }
}

export interface TokenBalance {
  token: string
  balance: string
  decimals: number
  symbol: string
}

export interface TransactionResult {
  hash: string
  from: string
  to: string
  value: string
  gasUsed: string
  status: 'pending' | 'success' | 'failed'
}

export interface AssetType {
  LAND: string
  HOUSE: string
}

export interface AssetInfo {
  tokenId: string
  assetType: string
  costWei: string
  vault: string
  fractionToken: string
  fractionalized: boolean
  uri: string
}

export interface FractionInfo {
  vault: string
  fractionToken: string
  totalSupply: string
  balance: string
}

export interface SaleInfo {
  vault: string
  fractionToken: string
  payToken: string
  treasury: string
  pricePerFraction: string
  start: string
  end: string
  cap: string
  sold: string
  maxPerWallet: string
  active: boolean
}
