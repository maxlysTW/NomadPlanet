import { useContract } from './useContract'
import type { Contract } from 'ethers'

export interface SaleInfo {
  vault: string
  fractionToken: string
  payToken: string
  treasury: string
  pricePerFraction: bigint
  start: bigint
  end: bigint
  cap: bigint
  sold: bigint
  maxPerWallet: bigint
  active: boolean
}

export interface StartSaleParams {
  tokenId: number
  vault: string
  payToken: string
  pricePerFraction: bigint
  cap: bigint
  maxPerWallet: bigint
  startTime: number
  endTime: number
}

export const useFundPool = () => {
  const contract = useContract('FixedPriceFractionSale') as Contract | null

  if (!contract) {
    return {
      startSale: async () => {
        throw new Error('Contract not initialized')
      },
      buyExact: async () => null,
      getSaleInfo: async () => null,
      getUserPurchased: async () => BigInt(0),
      getRemaining: async () => BigInt(0),
      depositTokens: async () => null,
      setSaleActive: async () => null,
    }
  }

  /**
   * 開始銷售
   */
  const startSale = async (params: StartSaleParams) => {
    try {
      const tx = await contract.startSale(
        params.tokenId,
        params.vault,
        params.payToken,
        params.pricePerFraction,
        params.cap,
        params.maxPerWallet,
        params.startTime,
        params.endTime,
      )

      const receipt = await tx.wait()

      return {
        txHash: tx.hash,
        receipt,
      }
    } catch (error: any) {
      throw new Error(`Start sale failed: ${error.message}`)
    }
  }

  /**
   * 購買指定數量的碎片
   */
  const buyExact = async (tokenId: number, amount: bigint, maxPay: bigint) => {
    try {
      const tx = await contract.buyExact(tokenId, amount, { value: maxPay })
      const receipt = await tx.wait()

      return {
        txHash: tx.hash,
        receipt,
      }
    } catch (error: any) {
      throw new Error(`Buy exact failed: ${error.message}`)
    }
  }

  /**
   * 獲取銷售信息
   */
  const getSaleInfo = async (tokenId: number): Promise<SaleInfo> => {
    try {
      const info = await contract.getSaleInfo(tokenId)

      return {
        vault: info.vault,
        fractionToken: info.fractionToken,
        payToken: info.payToken,
        treasury: info.treasury,
        pricePerFraction: info.pricePerFraction,
        start: info.start,
        end: info.end,
        cap: info.cap,
        sold: info.sold,
        maxPerWallet: info.maxPerWallet,
        active: info.active,
      }
    } catch (error: any) {
      throw new Error(`Get sale info failed: ${error.message}`)
    }
  }

  /**
   * 獲取用戶已購買數量
   */
  const getUserPurchased = async (tokenId: number, userAddress: string): Promise<bigint> => {
    try {
      return await contract.getUserPurchased(tokenId, userAddress)
    } catch (error: any) {
      throw new Error(`Get user purchased failed: ${error.message}`)
    }
  }

  /**
   * 獲取剩餘可購買數量
   */
  const getRemaining = async (tokenId: number): Promise<bigint> => {
    try {
      return await contract.getRemaining(tokenId)
    } catch (error: any) {
      throw new Error(`Get remaining failed: ${error.message}`)
    }
  }

  /**
   * 存入代幣
   */
  const depositTokens = async (tokenId: number, amount: bigint) => {
    try {
      const tx = await contract.depositTokens(tokenId, amount)
      const receipt = await tx.wait()

      return {
        txHash: tx.hash,
        receipt,
      }
    } catch (error: any) {
      throw new Error(`Deposit tokens failed: ${error.message}`)
    }
  }

  /**
   * 設定銷售狀態
   */
  const setSaleActive = async (tokenId: number, active: boolean) => {
    try {
      const tx = await contract.setSaleActive(tokenId, active)
      const receipt = await tx.wait()

      return {
        txHash: tx.hash,
        receipt,
      }
    } catch (error: any) {
      throw new Error(`Set sale active failed: ${error.message}`)
    }
  }

  return {
    startSale,
    buyExact,
    getSaleInfo,
    getUserPurchased,
    getRemaining,
    depositTokens,
    setSaleActive,
  }
}
