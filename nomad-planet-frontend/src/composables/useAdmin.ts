import { useContract, parseEther } from './useContract'

export function useAdmin() {
  const assetRegistry = useContract('AssetRegistry721')
  const vaultFactory = useContract('VaultFactory')
  const fixedSale = useContract('FixedPriceFractionSale')
  const fundraising = useContract('FundraisingSale')
  const kycGate = useContract('BasicKYCGate')
  const treasury = useContract('Treasury')

  if (!assetRegistry || !vaultFactory) {
    return {
      ready: false,
    }
  }

  const mintAsset = async (
    to: string,
    metadataURI: string,
    assetType: string,
    assetCostEth: string,
  ) => {
    const tx = await assetRegistry.mintAsset(to, metadataURI, assetType, parseEther(assetCostEth))
    const receipt = await tx.wait()
    return { txHash: tx.hash, receipt }
  }

  const setUnitPrice = async (assetType: string, unitPriceEth: string) => {
    const tx = await vaultFactory.setUnitPrice(assetType, parseEther(unitPriceEth))
    return await tx.wait()
  }

  const fractionalize = async (tokenId: string) => {
    const tx = await vaultFactory.fractionalize(BigInt(tokenId))
    return await tx.wait()
  }

  const createFixedSale = async (
    tokenId: string,
    fractionToken: string,
    priceEth: string,
    amount: string,
    durationHours: number,
  ) => {
    // 按 RWA005 流程：使用 startSale(tokenId, vault, payToken, pricePerFraction, cap, maxPerWallet, start, end)
    // 從註冊表或工廠取得 vault
    const info = await assetRegistry.getAssetInfo(BigInt(tokenId))
    const vault = info.vault as string
    const now = Math.floor(Date.now() / 1000)
    const start = BigInt(now)
    const end = BigInt(now + durationHours * 3600)
    const price = parseEther(priceEth)
    const cap = BigInt(amount)
    const maxPerWallet = cap
    const ETH_ZERO = '0x0000000000000000000000000000000000000000'

    const tx = await fixedSale.startSale(
      BigInt(tokenId),
      vault,
      ETH_ZERO,
      price,
      cap,
      maxPerWallet,
      start,
      end,
    )
    return await tx.wait()
  }

  const setFundraisingPrice = async (priceEthPerToken: string) => {
    const tx = await fundraising.updatePrice(parseEther(priceEthPerToken))
    return await tx.wait()
  }

  const setFundraisingLimits = async (minEth: string, maxEth: string) => {
    const tx = await fundraising.updateLimits(parseEther(minEth), parseEther(maxEth))
    return await tx.wait()
  }

  const startFundraising = async (durationHours: number, maxSupply: string) => {
    const tx = await fundraising.startSale(BigInt(durationHours * 3600), BigInt(maxSupply))
    return await tx.wait()
  }

  const grantKYC = async (user: string, days: number) => {
    const seconds = BigInt(days * 24 * 3600)
    const tx = await kycGate!.grantKYC(user, seconds)
    return await tx.wait()
  }

  const revokeKYC = async (user: string) => {
    const tx = await kycGate!.revokeKYC(user)
    return await tx.wait()
  }

  const distributeRevenue = async (tokenAddress: string, amountEth: string) => {
    const amount = parseEther(amountEth)
    const tx = await treasury!.distributeRevenue(tokenAddress, amount)
    return await tx.wait()
  }

  return {
    ready: true,
    mintAsset,
    setUnitPrice,
    fractionalize,
    createFixedSale,
    setFundraisingPrice,
    setFundraisingLimits,
    startFundraising,
    grantKYC,
    revokeKYC,
    distributeRevenue,
  }
}




