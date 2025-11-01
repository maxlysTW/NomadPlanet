import { useContract } from './useContract'
import type { Contract } from 'ethers'

export interface PoolInfo {
  token: string
  totalStaked: bigint
  accRevenuePerShare: bigint
  lastUpdateTime: bigint
  totalRevenue: bigint
  active: boolean
}

export const useRevenue = () => {
  const contract = useContract('RevenueSplitter') as Contract | null

  if (!contract) {
    return {
      depositRevenue: async () => null,
      claimRevenue: async () => BigInt(0),
      getPendingRevenue: async () => BigInt(0),
      getPoolInfo: async () => null,
      stake: async () => null,
      unstake: async () => null,
      getUserStake: async () => BigInt(0),
    }
  }

  /**
   * 存入收益
   */
  const depositRevenue = async (poolId: number, amount: bigint) => {
    try {
      const tx = await contract.depositRevenue(poolId, amount, { value: amount })
      const receipt = await tx.wait()

      return {
        txHash: tx.hash,
        receipt,
      }
    } catch (error: any) {
      throw new Error(`Deposit revenue failed: ${error.message}`)
    }
  }

  /**
   * 領取收益
   */
  const claimRevenue = async (poolId: number, userAddress?: string): Promise<bigint> => {
    try {
      const address = userAddress || (await useWeb3Store().userAddress)
      const tx = await contract.claimRevenue(poolId, address)
      const receipt = await tx.wait()

      // 從事件中解析領取的金額
      let claimedAmount = BigInt(0)
      const claimEvent = receipt.logs.find((log: any) => {
        try {
          const decoded = contract.interface.parseLog(log)
          return decoded?.name === 'RevenueClaimed'
        } catch {
          return false
        }
      })

      if (claimEvent) {
        const decoded = contract.interface.parseLog(claimEvent)
        claimedAmount = decoded?.args[2] || BigInt(0) // amount 在 args[2]
      }

      return claimedAmount
    } catch (error: any) {
      throw new Error(`Claim revenue failed: ${error.message}`)
    }
  }

  /**
   * 查詢待領取收益
   */
  const getPendingRevenue = async (poolId: number, userAddress?: string): Promise<bigint> => {
    try {
      const address = userAddress || (await useWeb3Store().userAddress)
      return await contract.getPendingRevenue(poolId, address)
    } catch (error: any) {
      throw new Error(`Get pending revenue failed: ${error.message}`)
    }
  }

  /**
   * 獲取池信息
   */
  const getPoolInfo = async (poolId: number): Promise<PoolInfo> => {
    try {
      const info = await contract.getPoolInfo(poolId)

      return {
        token: info.token,
        totalStaked: info.totalStaked,
        accRevenuePerShare: info.accRevenuePerShare,
        lastUpdateTime: info.lastUpdateTime,
        totalRevenue: info.totalRevenue,
        active: info.active,
      }
    } catch (error: any) {
      throw new Error(`Get pool info failed: ${error.message}`)
    }
  }

  /**
   * 質押
   */
  const stake = async (poolId: number, amount: bigint) => {
    try {
      const tx = await contract.stake(poolId, amount)
      const receipt = await tx.wait()

      return {
        txHash: tx.hash,
        receipt,
      }
    } catch (error: any) {
      throw new Error(`Stake failed: ${error.message}`)
    }
  }

  /**
   * 取消質押
   */
  const unstake = async (poolId: number, amount: bigint) => {
    try {
      const tx = await contract.unstake(poolId, amount)
      const receipt = await tx.wait()

      return {
        txHash: tx.hash,
        receipt,
      }
    } catch (error: any) {
      throw new Error(`Unstake failed: ${error.message}`)
    }
  }

  /**
   * 獲取用戶質押量
   */
  const getUserStake = async (poolId: number, userAddress?: string): Promise<bigint> => {
    try {
      const address = userAddress || (await useWeb3Store().userAddress)
      return await contract.getUserStake(poolId, address)
    } catch (error: any) {
      throw new Error(`Get user stake failed: ${error.message}`)
    }
  }

  return {
    depositRevenue,
    claimRevenue,
    getPendingRevenue,
    getPoolInfo,
    stake,
    unstake,
    getUserStake,
  }
}

// Helper function to get Web3Store
function useWeb3Store() {
  const { useWeb3Store } = require('@/stores/web3')
  return useWeb3Store()
}
