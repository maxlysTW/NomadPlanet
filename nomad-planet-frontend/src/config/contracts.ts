// 合約地址配置
export const CONTRACT_ADDRESSES = {
  // 本地開發 (Hardhat 31337)
  localhost: {
    SPOD: '0x95401dc811bb5740090279Ba06cfA8fcF6113778',
    Treasury: '0xf5059a5D33d5853360D16C683c16e67980206f36',
    FundraisingSale: '0x998abeb3E57409262aE5b751f60747921B33613E',
    RevenueSplitter: '',
    AssetRegistry721: '0x68B1D87F95878fE05B998F19b66F4baba5De1aed',
    VaultFactory: '0x3Aa5ebB10DC797CAC828524e59A333d0A371443c',
    BasicKYCGate: '0xB7f8BC63BbcaD18155201308C8f3540b07f84F5e',
    FixedPriceFractionSale: '',
    POOLS: { ETH: '', SPOD: '' },
    sHFToken: '',
    sLFToken: '',
    HouseStakingVault: '',
    LandStakingVault: '',
    RentalRevenueManager: '',
  },
  // 測試網配置 (Arbitrum Sepolia) - Re_RWA005 最新地址
  testnet: {
    // 核心合約
    SPOD: '0xFa851Efe8426aD3a16fC37bC56860A6aC5733742',
    Treasury: '0xb87a6f8D07f86D9204aEDE40429BF244177f616D', // Re_RWA005 最新地址
    FundraisingSale: '0xE975504D80073bEE3579236d9BF3Ce725aFCB9bD',
    RevenueSplitter: '0x7645113A136378884Ac42593CB02Ec4792779Dd1',

    // NFT 和碎片化合約
    AssetRegistry721: '0xe7daAC41801405ccdC64831E1d620df2a692e53d',
    VaultFactory: '0xAAa4c3245D69126760076EE965066900E7Efd5E4',
    BasicKYCGate: '0x290Ea766Ca99a7adA124c2291257491A9899dA2A',
    FixedPriceFractionSale: '0x6e385E9fA3A8Ad838d018C721Bc78dc550aaCf47',

    // 收益池
    POOLS: {
      ETH: '0x6ac1b981b4452354ad8bd156fe151bcb91252dea9ed7232af4d0e64b50c09dcf',
      SPOD: '0x9463ff7503d7c98fdb45aba4f33459d7205211b0fd0cace0537e4c5b113f5a81',
    },

    // 質押系統
    sHFToken: '0xE68ee00382c45A02F3023c5DCD3cC356259Cc8B7',
    sLFToken: '0xA95C23A87d063CDBFe4dD86af9c7532A4225a731',
    HouseStakingVault: '0x3fC4FCf725Ac2a824698E8Bdca9256d4b2f3F591',
    LandStakingVault: '0x284bAb515Fe036a5ddDD43a5b641d5bF0303c3b9',
    RentalRevenueManager: '0xc2F3747b141dd1968e517D097f75bBF6E052dFA2',
  },

  // 主網配置（待部署）
  mainnet: {
    SPOD: '',
    Treasury: '',
    FundraisingSale: '',
    RevenueSplitter: '',
    AssetRegistry721: '',
    VaultFactory: '',
    BasicKYCGate: '',
    FixedPriceFractionSale: '',
    POOLS: {
      ETH: '',
      SPOD: '',
    },
  },
}

// 網絡配置
export const NETWORK_CONFIG = {
  localhost: {
    name: 'Hardhat Local',
    chainId: 31337,
    rpcUrl: 'http://127.0.0.1:8545',
    blockExplorer: '',
  },
  testnet: {
    name: 'Arbitrum Sepolia',
    chainId: 421614,
    rpcUrl: 'https://sepolia-rollup.arbitrum.io/rpc',
    blockExplorer: 'https://sepolia.arbiscan.io/',
  },
  mainnet: {
    name: 'Arbitrum One',
    chainId: 42161,
    rpcUrl: '',
    blockExplorer: 'https://arbiscan.io/',
  },
}

// 根據環境返回對應的合約地址
export const getContractAddresses = () => {
  const w = typeof window !== 'undefined' ? (window as any) : null
  const chainHex = w?.ethereum?.chainId as string | undefined
  const chainId = chainHex ? parseInt(chainHex, 16) : undefined
  if (chainId === NETWORK_CONFIG.localhost.chainId) return CONTRACT_ADDRESSES.localhost
  if (chainId === NETWORK_CONFIG.testnet.chainId) return CONTRACT_ADDRESSES.testnet
  if (chainId === NETWORK_CONFIG.mainnet.chainId) return CONTRACT_ADDRESSES.mainnet
  const isMainnet = import.meta.env.PROD
  return isMainnet ? CONTRACT_ADDRESSES.mainnet : CONTRACT_ADDRESSES.testnet
}

// 獲取當前網絡配置
export const getNetworkConfig = () => {
  const w = typeof window !== 'undefined' ? (window as any) : null
  const chainHex = w?.ethereum?.chainId as string | undefined
  const chainId = chainHex ? parseInt(chainHex, 16) : undefined
  if (chainId === NETWORK_CONFIG.localhost.chainId) return NETWORK_CONFIG.localhost
  if (chainId === NETWORK_CONFIG.testnet.chainId) return NETWORK_CONFIG.testnet
  if (chainId === NETWORK_CONFIG.mainnet.chainId) return NETWORK_CONFIG.mainnet
  const isMainnet = import.meta.env.PROD
  return isMainnet ? NETWORK_CONFIG.mainnet : NETWORK_CONFIG.testnet
}

// 測試投資者地址（用於測試）
export const TEST_INVESTORS = [
  '0x43Cd10Fa65b6eDC4E0cAB4847CF181BD110E01a9', // 部署者/投資者1
  '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', // 投資者2
  '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', // 投資者3
]
