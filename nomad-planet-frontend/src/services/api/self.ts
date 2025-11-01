import axios from 'axios'
import { getSigner } from '@/services/web3/provider'
import { ethers } from 'ethers'

// 後端 API 基礎 URL（可透過環境變數配置）
const API_BASE_URL = import.meta.env.VITE_SELF_API_URL || 'http://localhost:3000'

export interface StartSelfResponse {
  sessionId: string
  verificationUrl?: string
  sessionUrl?: string // 兼容舊版
  qrImageUrl?: string // 可用 QR 生成庫生成
}

export async function startSelfVerification(): Promise<StartSelfResponse> {
  // 可選的錢包地址（未連接也允許啟動 Session）
  let address: string | undefined
  try {
    const signer = getSigner()
    if (signer) address = await signer.getAddress()
  } catch {}

  // 生成隨機 challenge
  const random = crypto.getRandomValues(new Uint8Array(16))
  const randomHex = Array.from(random)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
  const challenge = ethers.keccak256(ethers.toUtf8Bytes(`${Date.now()}-${randomHex}`))

  // 簡易 commitment（與地址綁定若存在）
  const commitment = ethers.keccak256(ethers.toUtf8Bytes(`${challenge}-${address || 'anonymous'}`))

  const payload: any = { challenge, commitment }
  if (address) payload.address = address

  const resp = await axios.post(`${API_BASE_URL}/api/self/start`, payload)

  const data = resp.data

  // 如果後端返回 verificationUrl，可用於生成 QR 碼
  // 使用 QR 碼生成庫（如 qrcode.js）或直接使用 URL
  return {
    sessionId: data.sessionId,
    verificationUrl: data.verificationUrl,
    sessionUrl: data.verificationUrl, // 兼容
    qrImageUrl: data.qrImageUrl, // 如果後端直接提供 QR 圖片
  }
}

export async function getSelfStatus(
  sessionId: string,
): Promise<{ status: 'pending' | 'approved' | 'rejected' }> {
  const resp = await axios.get(`${API_BASE_URL}/api/self/status/${sessionId}`)
  const data = resp.data

  // 後端返回的狀態：'pending' | 'verified' | 'failed'
  // 映射為前端期望的：'pending' | 'approved' | 'rejected'
  let status: 'pending' | 'approved' | 'rejected' = 'pending'
  if (data.status === 'verified') {
    status = 'approved'
  } else if (data.status === 'failed') {
    status = 'rejected'
  }

  return { status }
}

// 手機號驗證：發送驗證碼
export async function sendPhoneVerificationCode(
  phone: string,
  sessionId: string,
): Promise<{ ok: boolean; message: string; demoCode?: string }> {
  const resp = await axios.post(`${API_BASE_URL}/api/self/phone/send`, {
    phone,
    sessionId,
  })
  return resp.data
}

// 手機號驗證：驗證碼驗證
export async function verifyPhoneCode(
  phone: string,
  code: string,
  sessionId: string,
): Promise<{ ok: boolean; verified: boolean; message: string }> {
  const resp = await axios.post(`${API_BASE_URL}/api/self/phone/verify`, {
    phone,
    code,
    sessionId,
  })
  return resp.data
}
