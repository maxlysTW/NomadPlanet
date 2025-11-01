import { useContract, parseEther, formatEther } from './useContract'
import type { Contract } from 'ethers'

export type StakingPool = 'house' | 'land'

function getVault(pool: StakingPool): Contract | null {
  const name = pool === 'house' ? 'HouseStakingVault' : 'LandStakingVault'
  try {
    return useContract(name)
  } catch {
    return null
  }
}

export interface UserInfo {
  amount: string
  lockedUntil: number
  rewardDebt: string
  lockMonths: number
  pending: string
}

export const useStaking = (pool: StakingPool) => {
  const vault = getVault(pool)

  if (!vault) {
    return {
      deposit: async () => {
        throw new Error('Staking vault not initialized')
      },
      withdraw: async () => null,
      claim: async () => null,
      pendingReward: async () => '0',
      getUserInfo: async (): Promise<UserInfo> => ({
        amount: '0',
        lockedUntil: 0,
        rewardDebt: '0',
        lockMonths: 0,
        pending: '0',
      }),
    }
  }

  const deposit = async (amount: string, months: number) => {
    const tx = await vault.deposit(parseEther(amount), months)
    const receipt = await tx.wait()
    return { txHash: tx.hash, receipt }
  }

  const withdraw = async (amount: string) => {
    const tx = await vault.withdraw(parseEther(amount))
    const receipt = await tx.wait()
    return { txHash: tx.hash, receipt }
  }

  const claim = async () => {
    const tx = await vault.claim()
    const receipt = await tx.wait()
    return { txHash: tx.hash, receipt }
  }

  const pendingReward = async (): Promise<string> => {
    const ethers = require('ethers')
    const signer = await vault.runner!.getAddress()
    const pending = await vault.pendingReward(signer)
    return formatEther(pending)
  }

  const getUserInfo = async (): Promise<UserInfo> => {
    const ethers = require('ethers')
    const signer = await vault.runner!.getAddress()
    const info = await vault.getUserInfo(signer)
    return {
      amount: formatEther(info.amount),
      lockedUntil: Number(info.lockedUntil),
      rewardDebt: formatEther(info.rewardDebt),
      lockMonths: Number(info.lockMonths),
      pending: formatEther(info.pending),
    }
  }

  return { deposit, withdraw, claim, pendingReward, getUserInfo }
}
