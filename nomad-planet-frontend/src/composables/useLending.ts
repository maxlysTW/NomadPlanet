import { formatEther } from './useContract'
import { api } from '@/services/api'

export function useLending() {
  const getUserData = async (user: string) => {
    try {
      const data = await api.borrowing.getUser(user)
      return {
        collateral: data.collateral,
        debt: data.debt,
        ltv: Number(data.ltv ?? 0),
        health: Number(data.healthFactor ?? 0),
        interestBP: Number(data.interestBP ?? 0),
      }
    } catch {
      return null
    }
  }

  const depositCollateral = async (token: string, amountEth: string) => {
    return await api.borrowing.deposit(token, amountEth)
  }

  const borrow = async (amountEth: string) => {
    return await api.borrowing.borrow(amountEth)
  }

  const repay = async (amountEth: string) => {
    return await api.borrowing.repay(amountEth)
  }

  return { ready: true, getUserData, depositCollateral, borrow, repay }
}

export function useGovStaking() {
  const stake = async (amountEth: string) => api.staking.stake(amountEth)
  const withdraw = async (amountEth: string) => api.staking.unstake(amountEth)
  const claim = async () => api.staking.claim()
  const pending = async (user: string) => {
    const r = await api.staking.pending(user)
    return String(r.pending ?? '0')
  }

  return { ready: true, stake, withdraw, claim, pending }
}




