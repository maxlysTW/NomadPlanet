import axios from 'axios'
import type {
  Asset,
  Investment,
  Revenue,
  UserProfile,
  GovernanceProposal,
  AssetListResponse,
  InvestmentListResponse,
  RevenueListResponse,
  GovernanceListResponse,
  ApiResponse,
} from '@/types/api'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 資產 API
export const assetApi = {
  /**
   * 獲取資產列表
   */
  getAssets: async (params?: {
    page?: number
    pageSize?: number
    type?: 'LAND' | 'HOUSE'
    status?: string
  }): Promise<AssetListResponse> => {
    const response = await api.get<ApiResponse<AssetListResponse>>('/assets', { params })
    return response.data.data!
  },

  /**
   * 獲取資產詳情
   */
  getAsset: async (id: number): Promise<Asset> => {
    const response = await api.get<ApiResponse<Asset>>(`/assets/${id}`)
    return response.data.data!
  },
}

// 投資 API
export const investmentApi = {
  /**
   * 獲取投資記錄
   */
  getInvestments: async (params?: {
    page?: number
    pageSize?: number
    userId?: string
  }): Promise<InvestmentListResponse> => {
    const response = await api.get<ApiResponse<InvestmentListResponse>>('/investments', {
      params,
    })
    return response.data.data!
  },

  /**
   * 創建投資記錄
   */
  createInvestment: async (data: {
    assetId: number
    amount: number
    txHash: string
  }): Promise<Investment> => {
    const response = await api.post<ApiResponse<Investment>>('/investments', data)
    return response.data.data!
  },
}

// 收益 API
export const revenueApi = {
  /**
   * 獲取收益記錄
   */
  getRevenues: async (params?: {
    page?: number
    pageSize?: number
    userId?: string
  }): Promise<RevenueListResponse> => {
    const response = await api.get<ApiResponse<RevenueListResponse>>('/revenues', { params })
    return response.data.data!
  },

  /**
   * 領取收益
   */
  claimRevenue: async (id: number): Promise<void> => {
    await api.post<ApiResponse<void>>(`/revenues/${id}/claim`)
  },
}

// 用戶 API
export const userApi = {
  /**
   * 獲取用戶資料
   */
  getProfile: async (address: string): Promise<UserProfile> => {
    const response = await api.get<ApiResponse<UserProfile>>(`/users/${address}`)
    return response.data.data!
  },

  /**
   * 更新用戶資料
   */
  updateProfile: async (address: string, data: Partial<UserProfile>): Promise<UserProfile> => {
    const response = await api.put<ApiResponse<UserProfile>>(`/users/${address}`, data)
    return response.data.data!
  },
}

// 治理 API
export const governanceApi = {
  /**
   * 獲取提案列表
   */
  getProposals: async (params?: {
    page?: number
    pageSize?: number
    status?: string
  }): Promise<GovernanceListResponse> => {
    const response = await api.get<ApiResponse<GovernanceListResponse>>('/proposals', { params })
    return response.data.data!
  },

  /**
   * 獲取提案詳情
   */
  getProposal: async (id: number): Promise<GovernanceProposal> => {
    const response = await api.get<ApiResponse<GovernanceProposal>>(`/proposals/${id}`)
    return response.data.data!
  },

  /**
   * 創建提案
   */
  createProposal: async (data: {
    title: string
    description: string
  }): Promise<GovernanceProposal> => {
    const response = await api.post<ApiResponse<GovernanceProposal>>('/proposals', data)
    return response.data.data!
  },
}

export default api
