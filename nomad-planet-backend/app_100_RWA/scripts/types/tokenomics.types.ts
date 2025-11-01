/**
 * @file tokenomics.types.ts
 * @dev Tokenomics 配置的 TypeScript 類型定義
 */

/**
 * 質押參數介面
 */
export interface StakingParams {
  /** 最短鎖期（月） */
  lockMinMonths: number;
  /** 最長鎖期（月） */
  lockMaxMonths: number;
  /** 收益注入比例 (%) - null 表示 TBD */
  revenueInjectionPercent: number | null;
  /** 增值注入比例 (%) - null 表示 TBD */
  appreciationInjectionPercent?: number | null;
  /** 目標年化報酬率 (%) - null 表示 TBD */
  targetAPYPercent: number | null;
  /** 獎勵代幣最大供應量 - null 表示無上限 */
  rewardTokenMaxSupply: string | null;
  /** 轉帳銷毀費（基點，100 = 1%） */
  transferFeeBurnBP: number;
  /** 免手續費地址列表 */
  feeExemptAddresses: string[];
}

/**
 * SCMH 配置介面
 */
export interface SpaceCapsuleConfig {
  /** NFT 最大供應量 - null 表示無上限 */
  nftMaxSupply: number | null;
  /** ICO 價格（USD/枚） */
  icoPriceUsdPerNft: number;
  /** 每枚 NFT 對應的碎片數量 */
  houseFracPerNft: number;
  /** 碎片初始價格（USD/單位） */
  houseFracInitialUsdPerUnit: number;
  /** 質押參數 */
  staking: StakingParams;
}

/**
 * LAND 配置介面
 */
export interface LandConfig {
  /** NFT 最大供應量 - null 表示無上限 */
  nftMaxSupply: number | null;
  /** 鑄造價格（USD/枚） */
  mintPriceUsdPerNft: number;
  /** 每枚 NFT 對應的碎片數量 */
  landFracPerNft: number;
  /** 碎片初始價格（USD/單位） */
  landFracInitialUsdPerUnit: number;
  /** 質押參數（包含合併池選項） */
  staking: StakingParams & { 
    /** 是否與 SCMH 池合併 */
    mergePoolsWithSCMH: boolean;
  };
}

/**
 * KYC 配置介面
 */
export interface KYCConfig {
  /** 是否啟用 KYC 檢查 */
  enabled: boolean;
}

/**
 * 完整 Tokenomics 配置介面
 */
export interface TokenomicsConfig {
  /** 網路名稱 */
  network: string;
  /** SCMH 配置 */
  scmh: SpaceCapsuleConfig;
  /** LAND 配置 */
  land: LandConfig;
  /** KYC 配置 */
  kyc: KYCConfig;
}

