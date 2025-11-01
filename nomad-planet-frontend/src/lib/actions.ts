import { api } from '@/services/api'

export async function healthCheck() {
  const h = await api.health()
  return { ok: true, info: h }
}

// SPOD 募資（ETH）
export async function buySPOD(ethAmount: string) {
  return await api.sale.buySpod(ethAmount)
}

// 固定價購買碎片（ETH）
export async function buyFractionExact(_tokenId: number, _amount: bigint) {
  // Deferred to backend API later
  throw new Error('Not implemented: will be handled via backend API')
}

// 碎片代幣質押（依資產類型路由到 House/Land Vault）
export async function stakeFractions(_tokenAddress: string, _tokenType: 'HOUSE' | 'LAND', amountWhole: string, _lockMonths: number) {
  return await api.staking.stake(amountWhole)
}

export async function claimStakingRewards(_tokenType: 'HOUSE' | 'LAND') {
  return await api.staking.claim()
}

export async function withdrawStakeAll(_tokenType: 'HOUSE' | 'LAND') {
  // emulate withdraw-all by passing amount='0' to backend stub
  return await api.staking.unstake('0')
}

// RevenueSplitter 路徑（若使用平台收益分配池）
export async function claimRevenue(_poolId: number, _user: string) {
  throw new Error('Not implemented: will be handled via backend API')
}

export async function getPendingRevenue(_poolId: number, _user: string) {
  return 0
}



