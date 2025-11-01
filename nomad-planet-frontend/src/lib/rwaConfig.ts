// RWA shared config for Nomad Planet frontend (aligned with app_100_RWA/frontend/config.js)
export const NETWORK = {
  name: 'Arbitrum Sepolia',
  chainId: 421614,
  rpcUrl: 'https://arbitrum-sepolia.blockpi.network/v1/rpc/public',
  blockExplorer: 'https://sepolia.arbiscan.io/'
};

export const CONTRACTS = {
  SPOD: '0xFa851Efe8426aD3a16fC37bC56860A6aC5733742',
  Treasury: '0xb87a6f8D07f86D9204aEDE40429BF244177f616D',
  FundraisingSale: '0xE975504D80073bEE3579236d9BF3Ce725aFCB9bD',
  RevenueSplitter: '0x7645113A136378884Ac42593CB02Ec4792779Dd1',
  AssetRegistry721: '0xe7daAC41801405ccdC64831E1d620df2a692e53d',
  VaultFactory: '0xAAa4c3245D69126760076EE965066900E7Efd5E4',
  BasicKYCGate: '0x290Ea766Ca99a7adA124c2291257491A9899dA2A',
  FixedPriceFractionSale: '0x6e385E9fA3A8Ad838d018C721Bc78dc550aaCf47',
  sHFToken: '0xE68ee00382c45A02F3023c5DCD3cC356259Cc8B7',
  sLFToken: '0xA95C23A87d063CDBFe4dD86af9c7532A4225a731',
  HouseStakingVault: '0x3fC4FCf725Ac2a824698E8Bdca9256d4b2f3F591',
  LandStakingVault: '0x284bAb515Fe036a5ddDD43a5b641d5bF0303c3b9',
  RentalRevenueManager: '0xc2F3747b141dd1968e517D097f75bBF6E052dFA2'
} as const;

export const ABIS = {
  SPOD: [
    'function name() view returns (string)',
    'function symbol() view returns (string)',
    'function decimals() view returns (uint8)',
    'function totalSupply() view returns (uint256)',
    'function balanceOf(address) view returns (uint256)',
    'function transfer(address,uint256) returns (bool)',
    'function approve(address,uint256) returns (bool)',
    'function allowance(address,address) view returns (uint256)'
  ],
  ASSET_REGISTRY: [
    'function mintAsset(address to, string uri, bytes32 assetType, uint256 costWei) external returns (uint256)',
    'function getAssetInfo(uint256 tokenId) view returns (tuple(bytes32 assetType, uint256 costWei, address vault, address fractionToken, bool fractionalized))',
    'function getNextTokenId() view returns (uint256)',
    'function tokenURI(uint256 tokenId) view returns (string)',
    'function ownerOf(uint256 tokenId) view returns (address)',
    'function approve(address,uint256)'
  ],
  VAULT_FACTORY: [
    'function fractionalize(uint256 tokenId) returns (address vault,address fractionToken,uint256 supply)',
    'function setUnitPrice(bytes32 assetType,uint256 priceWei)',
    'function vaults(uint256 tokenId) view returns (address)',
    'function fractionTokens(uint256 tokenId) view returns (address)'
  ],
  FUNDRAISING_SALE: [
    'function startSale(uint256 duration,uint256 maxSupply)',
    'function endSale()',
    'function updatePrice(uint256 newPrice)',
    'function updateLimits(uint256 minPurchase,uint256 maxPurchase)',
    'function buySPOD() payable',
    'function getSaleInfo() view returns (bool active,uint256 startTime,uint256 endTime,uint256 price,uint256 maxSupply,uint256 sold,uint256 remaining)',
    'function minPurchaseWei() view returns (uint256)',
    'function maxPurchaseWei() view returns (uint256)'
  ],
  TREASURY: [
    'function distributeRevenue(address token,uint256 amount)',
    'function getAvailableBalance() view returns (uint256)'
  ],
  REVENUE_SPLITTER: [
    'function depositRevenue(uint256 poolId,uint256 amount) payable',
    'function claimRevenue(uint256 poolId,address user) returns (uint256)',
    'function getPendingRevenue(uint256 poolId,address user) view returns (uint256)'
  ],
  FIXED_PRICE_SALE: [
    'function startSale(uint256 tokenId,address vault,address payToken,uint256 pricePerFraction,uint256 cap,uint256 maxPerWallet,uint256 start,uint256 end)',
    'function buyExact(uint256 tokenId,uint256 amount,uint256 maxPay) payable',
    'function depositTokens(uint256 tokenId,uint256 amountWei)',
    'function setSaleActive(uint256 tokenId,bool active)',
    'function getSaleInfo(uint256 tokenId) view returns (tuple(address vault,address fractionToken,address payToken,address treasury,uint256 pricePerFraction,uint256 start,uint256 end,uint256 cap,uint256 sold,uint256 maxPerWallet,bool active))',
    'function getRemaining(uint256 tokenId) view returns (uint256)'
  ],
  STAKING_VAULT_V2: [
    'function deposit(uint256 amount,uint256 months)',
    'function withdraw(uint256 amount)',
    'function claim()',
    'function pendingReward(address) view returns (uint256)',
    'function getUserInfo(address) view returns (uint256 amount,uint256 lockedUntil,uint256 rewardDebt,uint256 lockMonths,uint256 pending,uint256 dynamicAPY)',
    'function lockMinMonths() view returns (uint256)',
    'function lockMaxMonths() view returns (uint256)'
  ]
} as const;

export const UTILS = {
  getAssetType: (type: 'HOUSE' | 'LAND') => {
    const { id } = new TextEncoder(); // shim for TS; ethers v6 has utils
    return type === 'LAND' ?
      (globalThis as any).ethers?.id('LAND') :
      (globalThis as any).ethers?.id('HOUSE');
  }
};

export type ContractsMap = typeof CONTRACTS;




