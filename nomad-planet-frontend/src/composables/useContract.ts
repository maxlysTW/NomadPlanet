import { getContract, getReadOnlyContract } from '@/services/web3/provider'
import type { Contract } from 'ethers'
import type { BigNumberish } from 'ethers'

export function useContract(contractName: string) {
  const contract = getContract(contractName as any)
  if (!contract) {
    if (import.meta.env.DEV) {
      console.warn(`[useContract] Contract not found: ${contractName}`)
    }
    return null
  }
  return contract
}

export function useReadOnlyContract(contractName: string) {
  const contract = getReadOnlyContract(contractName as any)
  if (!contract) {
    if (import.meta.env.DEV) {
      console.warn(`[useReadOnlyContract] Contract not found: ${contractName}`)
    }
    return null
  }
  return contract
}

/**
 * 格式化以太幣數量
 */
export function formatEther(value: BigNumberish): string {
  const ethers = require('ethers')
  return ethers.formatEther(value)
}

/**
 * 將以太幣轉換為 Wei
 */
export function parseEther(value: string): bigint {
  const ethers = require('ethers')
  return ethers.parseEther(value)
}
