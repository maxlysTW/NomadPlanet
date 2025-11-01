import { useContract } from './useContract'
import { useAssetRegistry } from './useAssetRegistry'
import type { Contract } from 'ethers'

export interface FractionalizeResult {
  txHash: string
  vault: string
  fractionToken: string
  supply: bigint
  receipt: any
}

export const useVaultFactory = () => {
  const contract = useContract('VaultFactory') as Contract | null
  const { approve } = useAssetRegistry()

  if (!contract) {
    return {
      fractionalize: async () => {
        throw new Error('Contract not initialized')
      },
      setUnitPrice: async () => null,
      getVault: async () => '',
      getFractionToken: async () => '',
    }
  }

  /**
   * 碎片化資產
   */
  const fractionalize = async (
    tokenId: number,
    assetRegistryAddress: string,
  ): Promise<FractionalizeResult> => {
    try {
      // 1. 授權 NFT 給 Factory
      await approve(contract.target as string, tokenId)

      // 2. 調用碎片化方法
      const tx = await contract.fractionalize(tokenId)
      const receipt = await tx.wait()

      // 從事件中獲取返回結果
      const event = receipt.logs.find((log: any) => {
        return (
          log.topics &&
          log.topics[0] === contract.interface.getEvent('NFTFractionalized')?.topicHash
        )
      })

      let vault = ''
      let fractionToken = ''
      let supply = BigInt(0)

      if (event) {
        // 解析事件數據
        const decoded = contract.interface.parseLog(event)
        if (decoded) {
          vault = decoded.args.fractionToken || ''
          fractionToken = decoded.args.fractionToken || ''
          supply = decoded.args.totalSupply || BigInt(0)
        }
      }

      return {
        txHash: tx.hash,
        vault,
        fractionToken,
        supply,
        receipt,
      }
    } catch (error: any) {
      throw new Error(`Fractionalize failed: ${error.message}`)
    }
  }

  /**
   * 設定資產類型單位價格
   */
  const setUnitPrice = async (assetType: 'LAND' | 'HOUSE', priceWei: bigint) => {
    try {
      // 獲取 ASSET_TYPE 常量
      const assetRegistryContract = useContract('AssetRegistry721') as Contract
      const assetTypeHash =
        assetType === 'LAND'
          ? await assetRegistryContract.ASSET_TYPE_LAND()
          : await assetRegistryContract.ASSET_TYPE_HOUSE()

      // 調用設定價格
      const tx = await contract.setUnitPrice(assetTypeHash, priceWei)
      const receipt = await tx.wait()

      return {
        txHash: tx.hash,
        receipt,
      }
    } catch (error: any) {
      throw new Error(`Set unit price failed: ${error.message}`)
    }
  }

  /**
   * 獲取金庫地址
   */
  const getVault = async (tokenId: number): Promise<string> => {
    try {
      return await contract.vaults(tokenId)
    } catch (error: any) {
      throw new Error(`Get vault failed: ${error.message}`)
    }
  }

  /**
   * 獲取碎片代幣地址
   */
  const getFractionToken = async (tokenId: number): Promise<string> => {
    try {
      return await contract.fractionTokens(tokenId)
    } catch (error: any) {
      throw new Error(`Get fraction token failed: ${error.message}`)
    }
  }

  return {
    fractionalize,
    setUnitPrice,
    getVault,
    getFractionToken,
  }
}
