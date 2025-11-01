const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000'

async function request(path: string, options?: RequestInit) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options,
  })
  if (!res.ok) throw new Error(`API ${res.status}`)
  return await res.json()
}

export const api = {
  health: () => request('/api/health'),

  // Auth / Self
  login: (address: string) => request('/api/auth/login', { method: 'POST', body: JSON.stringify({ address }) }),
  selfVerify: () => request('/api/self/verify', { method: 'POST' }),

  // Assets
  listAssets: () => request('/api/assets'),
  getAsset: (id: string | number) => request(`/api/assets/${id}`),

  // Staking
  staking: {
    pending: (address: string) => request(`/api/staking/${address}/pending`),
    stake: (amount: string) => request('/api/staking/stake', { method: 'POST', body: JSON.stringify({ amount }) }),
    unstake: (amount: string) => request('/api/staking/unstake', { method: 'POST', body: JSON.stringify({ amount }) }),
    claim: () => request('/api/staking/claim', { method: 'POST' }),
  },

  // Borrowing
  borrowing: {
    getUser: (address: string) => request(`/api/borrowing/${address}`),
    deposit: (token: string, amount: string) => request('/api/borrowing/deposit', { method: 'POST', body: JSON.stringify({ token, amount }) }),
    borrow: (amount: string) => request('/api/borrowing/borrow', { method: 'POST', body: JSON.stringify({ amount }) }),
    repay: (amount: string) => request('/api/borrowing/repay', { method: 'POST', body: JSON.stringify({ amount }) }),
  },

  // Sales
  sale: {
    buySpod: (ethAmount: string) => request('/api/sale/buy-spod', { method: 'POST', body: JSON.stringify({ ethAmount }) }),
  },
}


