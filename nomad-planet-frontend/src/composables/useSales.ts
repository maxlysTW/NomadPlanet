import { useContract, parseEther, formatEther } from './useContract'

export function useFundraising() {
  const sale = useContract('FundraisingSale')
  if (!sale) {
    return { ready: false }
  }

  const getSaleInfo = async () => {
    const info = await sale.getSaleInfo()
    return info
  }

  const buy = async (ethAmount: string) => {
    const tx = await sale.buySPOD({ value: parseEther(ethAmount) })
    return await tx.wait()
  }

  return { ready: true, getSaleInfo, buy }
}

export function useFixedSale() {
  const sale = useContract('FixedPriceFractionSale')
  if (!sale) {
    return { ready: false }
  }

  const getSaleInfo = async (tokenId: string) => {
    return await sale.getSaleInfo(BigInt(tokenId))
  }

  const getRemaining = async (tokenId: string) => {
    const r = await sale.getRemaining(BigInt(tokenId))
    return r as bigint
  }

  const buyExact = async (tokenId: string, amount: string, totalPriceEth: string) => {
    const tx = await sale.buyExact(BigInt(tokenId), BigInt(amount), parseEther(totalPriceEth), {
      value: parseEther(totalPriceEth),
    })
    return await tx.wait()
  }

  return { ready: true, getSaleInfo, getRemaining, buyExact }
}




