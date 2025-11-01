// 合約 ABI 定義（從 config.js 提取）

export const SPOD_ABI = [
  'function name() external view returns (string)',
  'function symbol() external view returns (string)',
  'function decimals() external view returns (uint8)',
  'function totalSupply() external view returns (uint256)',
  'function balanceOf(address account) external view returns (uint256)',
  'function transfer(address to, uint256 amount) external returns (bool)',
  'function approve(address spender, uint256 amount) external returns (bool)',
  'function allowance(address owner, address spender) external view returns (uint256)',
  'function mint(address to, uint256 amount) external',
  'function pause() external',
  'function unpause() external',
]

export const ASSET_REGISTRY_ABI = [
  'function mintAsset(address to, string calldata uri, bytes32 assetType, uint256 costWei) external returns (uint256)',
  'function getAsset(uint256 tokenId) external view returns (address vault, address fractionToken, uint256 projectId, bool isActive)',
  'function getAssetInfo(uint256 tokenId) external view returns (tuple(bytes32 assetType, uint256 costWei, address vault, address fractionToken, bool fractionalized))',
  'function getNextTokenId() external view returns (uint256)',
  'function setVaultFactory(address factory) external',
  'function setKYCGate(address gate) external',
  'function hasRole(bytes32 role, address account) external view returns (bool)',
  'function MINTER_ROLE() external view returns (bytes32)',
  'function PAUSER_ROLE() external view returns (bytes32)',
  'function DEFAULT_ADMIN_ROLE() external view returns (bytes32)',
  'function name() external view returns (string)',
  'function symbol() external view returns (string)',
  'function totalSupply() external view returns (uint256)',
  'function tokenURI(uint256 tokenId) external view returns (string)',
  'function ownerOf(uint256 tokenId) external view returns (address)',
  'function balanceOf(address owner) external view returns (uint256)',
  'function approve(address to, uint256 tokenId) external',
  'function getApproved(uint256 tokenId) external view returns (address)',
  'function pause() external',
  'function unpause() external',
  'function ASSET_TYPE_HOUSE() external view returns (bytes32)',
  'function ASSET_TYPE_LAND() external view returns (bytes32)',
  // ERC721 事件
  'event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)',
  'event AssetMinted(uint256 indexed tokenId, address indexed owner, string tokenURI)',
]

export const VAULT_FACTORY_ABI = [
  'function fractionalize(uint256 tokenId) external returns (address vault, address fractionToken, uint256 supply)',
  'function setUnitPrice(bytes32 assetType, uint256 priceWei) external',
  'function vaults(uint256 tokenId) external view returns (address)',
  'function fractionTokens(uint256 tokenId) external view returns (address)',
  'function hasRole(bytes32 role, address account) external view returns (bool)',
  'function OPERATOR_ROLE() external view returns (bytes32)',
  'function ADMIN_ROLE() external view returns (bytes32)',
  'function DEFAULT_ADMIN_ROLE() external view returns (bytes32)',
  'function pause() external',
  'function unpause() external',
]

export const KYC_GATE_ABI = [
  'function grantKYC(address user, uint256 duration) external',
  'function revokeKYC(address user) external',
  'function isKYCed(address user) external view returns (bool)',
  'function hasRole(bytes32 role, address account) external view returns (bool)',
  'function ADMIN_ROLE() external view returns (bytes32)',
  'function DEFAULT_ADMIN_ROLE() external view returns (bytes32)',
  'function pause() external',
  'function unpause() external',
]

export const FUNDRAISING_SALE_ABI = [
  'function startSale(uint256 duration, uint256 maxSupply) external',
  'function endSale() external',
  'function updatePrice(uint256 newPrice) external',
  'function updateLimits(uint256 minPurchase, uint256 maxPurchase) external',
  'function buySPOD() external payable',
  'function getSaleInfo() external view returns (bool active, uint256 startTime, uint256 endTime, uint256 price, uint256 maxSupply, uint256 sold, uint256 remaining)',
  'function getStats() external view returns (uint256 totalETH, uint256 totalSPOD, uint256 spodBalance)',
  'function getUserInfo(address user) external view returns (uint256 purchasedSPOD, uint256 spentETH)',
  'function calculateSPODAmount(uint256 ethAmount) external view returns (uint256 spodAmount)',
  'function calculateETHAmount(uint256 spodAmount) external view returns (uint256 ethAmount)',
  'function minPurchaseWei() external view returns (uint256)',
  'function maxPurchaseWei() external view returns (uint256)',
  'function hasRole(bytes32 role, address account) external view returns (bool)',
  'function OPERATOR_ROLE() external view returns (bytes32)',
  'function pause() external',
  'function unpause() external',
]

export const TREASURY_ABI = [
  'function receiveRevenue() external payable',
  'function receiveAssetSaleRevenue(uint8 assetType, string reason) payable',
  'function receiveSPODFundraising(string reason) payable',
  'function receiveRentalRevenue(string reason) payable',
  'function distributeRevenue(address token, uint256 amount) external',
  'function distributeManually(address to, uint256 amount, string reason)',
  'function sendETH(address to, uint256 amount, string reason)',
  'function getBalance(address token) external view returns (uint256)',
  'function getFundingStats() view returns (uint256 spodFundraising, uint256 scmhSales, uint256 landSales, uint256 rentalRevenue, uint256 totalReceived, uint256 totalSpent, uint256 available)',
  'function getAvailableBalance() view returns (uint256)',
  'function revenuePoolFraction() view returns (address)',
  'function revenuePoolSpod() view returns (address)',
  'function setRevenuePools(address fractionPool, address spodPool) external',
  'function hasRole(bytes32 role, address account) external view returns (bool)',
  'function TREASURER_ROLE() external view returns (bytes32)',
  'function pause() external',
  'function unpause() external',
  'event AssetSaleReceived(uint8 indexed assetType, address indexed from, uint256 amount, string reason)',
  'event SPODFundraisingReceived(address indexed from, uint256 amount, string reason)',
  'event ManualDistribution(address indexed to, uint256 amount, string reason)',
]

export const REVENUE_SPLITTER_ABI = [
  'function depositRevenue(uint256 poolId, uint256 amount) external payable',
  'function claimRevenue(uint256 poolId, address user) external returns (uint256)',
  'function getPendingRevenue(uint256 poolId, address user) external view returns (uint256)',
  'function getPoolInfo(uint256 poolId) external view returns (address token, uint256 totalStaked, uint256 accRevenuePerShare, uint256 lastUpdateTime, uint256 totalRevenue, bool active)',
  'function stake(uint256 poolId, uint256 amount) external',
  'function unstake(uint256 poolId, uint256 amount) external',
  'function getUserStake(uint256 poolId, address user) external view returns (uint256)',
  'function hasRole(bytes32 role, address account) external view returns (bool)',
  'function DEPOSITOR_ROLE() external view returns (bytes32)',
  'function pause() external',
  'function unpause() external',
]

export const FIXED_PRICE_SALE_ABI = [
  'function startSale(uint256 tokenId, address vault, address payToken, uint256 pricePerFraction, uint256 cap, uint256 maxPerWallet, uint256 start, uint256 end) external',
  'function buyExact(uint256 tokenId, uint256 amount, uint256 maxPay) external payable',
  'function depositTokens(uint256 tokenId, uint256 amountWei) external',
  'function setSaleActive(uint256 tokenId, bool active) external',
  'function getSaleInfo(uint256 tokenId) external view returns (tuple(address vault, address fractionToken, address payToken, address treasury, uint256 pricePerFraction, uint256 start, uint256 end, uint256 cap, uint256 sold, uint256 maxPerWallet, bool active))',
  'function getUserPurchased(uint256 tokenId, address user) external view returns (uint256)',
  'function getRemaining(uint256 tokenId) external view returns (uint256)',
  'function setTreasury(address treasury_) external',
  'function hasRole(bytes32 role, address account) external view returns (bool)',
  'function pause() external',
  'function unpause() external',
]

// Staking Reward Token (sHF/sLF)
export const STAKING_REWARD_ABI = [
  'function balanceOf(address account) external view returns (uint256)',
  'function totalSupply() external view returns (uint256)',
  'function setTransferFee(uint256 newFeeBP) external',
  'function setSupplyCap(uint256 newCap) external',
]

// Staking Vault (House/Land)
export const STAKING_VAULT_ABI = [
  'function deposit(uint256 amount, uint256 months) external',
  'function withdraw(uint256 amount) external',
  'function claim() external',
  'function notifyRewardAmount(uint256 amount) external',
  'function pendingReward(address user) external view returns (uint256)',
  'function getUserInfo(address user) external view returns (uint256 amount, uint256 lockedUntil, uint256 rewardDebt, uint256 lockMonths, uint256 pending)',
  'function totalStaked() external view returns (uint256)',
  'function setLockPeriod(uint256 minMonths, uint256 maxMonths) external',
  'function setExemptAddress(address account, bool exempt) external',
]

// ABI 映射
export const CONTRACT_ABIS = {
  SPOD: SPOD_ABI,
  AssetRegistry721: ASSET_REGISTRY_ABI,
  VaultFactory: VAULT_FACTORY_ABI,
  BasicKYCGate: KYC_GATE_ABI,
  FundraisingSale: FUNDRAISING_SALE_ABI,
  Treasury: TREASURY_ABI,
  RevenueSplitter: REVENUE_SPLITTER_ABI,
  FixedPriceFractionSale: FIXED_PRICE_SALE_ABI,
  // Staking
  sHFToken: STAKING_REWARD_ABI,
  sLFToken: STAKING_REWARD_ABI,
  HouseStakingVault: STAKING_VAULT_ABI,
  LandStakingVault: STAKING_VAULT_ABI,
} as const
