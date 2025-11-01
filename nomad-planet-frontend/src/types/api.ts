// 後端 API 類型定義

export interface Asset {
  id: number
  name: string
  type: 'LAND' | 'HOUSE'
  cost: number
  fractionPrice: number
  totalSupply: number
  soldSupply: number
  imageUrl: string
  description?: string
  location?: string
  status: 'active' | 'sold_out' | 'coming_soon'
  created_at: string
  updated_at: string
}

export interface Investment {
  id: number
  assetId: number
  userId: string
  amount: number
  fractions: number
  timestamp: string
  txHash: string
  status: 'pending' | 'confirmed' | 'failed'
}

export interface Revenue {
  id: number
  assetId: number
  amount: number
  token: string
  distributionDate: string
  claimable: number
  claimed: number
  timestamp: string
}

export interface UserProfile {
  address: string
  kycStatus: 'pending' | 'approved' | 'rejected'
  kycDate?: string
  totalInvested: number
  totalAssets: number
  totalRevenue: number
}

export interface GovernanceProposal {
  id: number
  title: string
  description: string
  proposer: string
  startTime: number
  endTime: number
  voteCount: number
  status: 'active' | 'passed' | 'rejected' | 'executed'
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

// API 端點類型
export type AssetListResponse = PaginatedResponse<Asset>
export type InvestmentListResponse = PaginatedResponse<Investment>
export type RevenueListResponse = PaginatedResponse<Revenue>
export type GovernanceListResponse = PaginatedResponse<GovernanceProposal>
