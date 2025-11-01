import { useContract, useReadOnlyContract } from './useContract'
import type { Contract } from 'ethers'

export interface MintAssetParams {
  to: string
  uri: string
  assetType: 'LAND' | 'HOUSE'
  costWei: bigint
}

export interface AssetInfo {
  assetType: string
  costWei: bigint
  vault: string
  fractionToken: string
  fractionalized: boolean
}

export const useAssetRegistry = () => {
  const contract = useContract('AssetRegistry721') as Contract | null

  if (!contract) {
    return {
      mintAsset: async () => {
        throw new Error('Contract not initialized')
      },
      getAsset: async () => null,
      getAssetInfo: async () => null,
      tokenURI: async () => '',
      ownerOf: async () => '',
      approve: async () => null,
    }
  }

  /**
   * 鑄造資產 NFT
   */
  const mintAsset = async (params: MintAssetParams) => {
    try {
      // 獲取 ASSET_TYPE 常量
      const assetTypeHash =
        params.assetType === 'LAND'
          ? await contract.ASSET_TYPE_LAND()
          : await contract.ASSET_TYPE_HOUSE()

      // 調用鑄造方法
      const tx = await contract.mintAsset(params.to, params.uri, assetTypeHash, params.costWei)

      const receipt = await tx.wait()

      // 從事件中獲取 tokenId
      const mintEvent = receipt.logs.find((log: any) => log.fragment?.name === 'AssetMinted')

      const tokenId = mintEvent ? parseInt(mintEvent.args[0]) : null

      return {
        txHash: tx.hash,
        tokenId,
        receipt,
      }
    } catch (error: any) {
      throw new Error(`Mint asset failed: ${error.message}`)
    }
  }

  /**
   * 查詢資產基本信息
   */
  const getAsset = async (tokenId: number) => {
    try {
      const [vault, fractionToken, projectId, isActive] = await contract.getAsset(tokenId)

      return {
        vault,
        fractionToken,
        projectId: projectId.toString(),
        isActive,
      }
    } catch (error: any) {
      throw new Error(`Get asset failed: ${error.message}`)
    }
  }

  /**
   * 查詢資產完整信息
   */
  const getAssetInfo = async (tokenId: number): Promise<AssetInfo> => {
    try {
      const info = await contract.getAssetInfo(tokenId)

      return {
        assetType: info.assetType,
        costWei: info.costWei,
        vault: info.vault,
        fractionToken: info.fractionToken,
        fractionalized: info.fractionalized,
      }
    } catch (error: any) {
      throw new Error(`Get asset info failed: ${error.message}`)
    }
  }

  /**
   * 獲取 token URI
   */
  const tokenURI = async (tokenId: number): Promise<string> => {
    try {
      return await contract.tokenURI(tokenId)
    } catch (error: any) {
      throw new Error(`Get token URI failed: ${error.message}`)
    }
  }

  /**
   * 獲取 NFT 擁有者
   */
  const ownerOf = async (tokenId: number): Promise<string> => {
    try {
      return await contract.ownerOf(tokenId)
    } catch (error: any) {
      throw new Error(`Get owner failed: ${error.message}`)
    }
  }

  /**
   * 授權操作
   */
  const approve = async (to: string, tokenId: number) => {
    try {
      const tx = await contract.approve(to, tokenId)
      const receipt = await tx.wait()

      return {
        txHash: tx.hash,
        receipt,
      }
    } catch (error: any) {
      throw new Error(`Approve failed: ${error.message}`)
    }
  }

  return {
    mintAsset,
    getAsset,
    getAssetInfo,
    tokenURI,
    ownerOf,
    approve,
  }
}
