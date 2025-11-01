import { useContract } from './useContract'
import type { Contract } from 'ethers'

export const useKYC = () => {
  const contract = useContract('BasicKYCGate') as Contract | null

  if (!contract) {
    return {
      grantKYC: async () => null,
      revokeKYC: async () => null,
      isKYCed: async () => false,
      batchGrantKYC: async () => null,
      batchRevokeKYC: async () => null,
    }
  }

  /**
   * 授予 KYC
   */
  const grantKYC = async (userAddress: string, duration: number) => {
    try {
      const tx = await contract.grantKYC(userAddress, duration)
      const receipt = await tx.wait()

      return {
        txHash: tx.hash,
        receipt,
      }
    } catch (error: any) {
      throw new Error(`Grant KYC failed: ${error.message}`)
    }
  }

  /**
   * 撤銷 KYC
   */
  const revokeKYC = async (userAddress: string) => {
    try {
      const tx = await contract.revokeKYC(userAddress)
      const receipt = await tx.wait()

      return {
        txHash: tx.hash,
        receipt,
      }
    } catch (error: any) {
      throw new Error(`Revoke KYC failed: ${error.message}`)
    }
  }

  /**
   * 檢查 KYC 狀態
   */
  const isKYCed = async (userAddress: string): Promise<boolean> => {
    try {
      return await contract.isKYCed(userAddress)
    } catch (error: any) {
      throw new Error(`Check KYC failed: ${error.message}`)
    }
  }

  /**
   * 批量授予 KYC
   */
  const batchGrantKYC = async (userAddresses: string[], durations: number[]) => {
    try {
      const txs = await Promise.all(
        userAddresses.map((address, index) => contract.grantKYC(address, durations[index] || 0)),
      )

      const receipts = await Promise.all(txs.map((tx) => tx.wait()))

      return {
        txHashes: txs.map((tx) => tx.hash),
        receipts,
      }
    } catch (error: any) {
      throw new Error(`Batch grant KYC failed: ${error.message}`)
    }
  }

  /**
   * 批量撤銷 KYC
   */
  const batchRevokeKYC = async (userAddresses: string[]) => {
    try {
      const txs = await Promise.all(userAddresses.map((address) => contract.revokeKYC(address)))

      const receipts = await Promise.all(txs.map((tx) => tx.wait()))

      return {
        txHashes: txs.map((tx) => tx.hash),
        receipts,
      }
    } catch (error: any) {
      throw new Error(`Batch revoke KYC failed: ${error.message}`)
    }
  }

  return {
    grantKYC,
    revokeKYC,
    isKYCed,
    batchGrantKYC,
    batchRevokeKYC,
  }
}
