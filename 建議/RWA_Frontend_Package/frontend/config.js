// RWA 平台配置文件
// 統一管理所有合約地址、ABI 和網絡配置

const CONFIG = {
    // 網絡配置
    NETWORK: {
        name: 'Arbitrum Sepolia',
        chainId: 421614,
        rpcUrl: 'https://sepolia-rollup.arbitrum.io/rpc',
        blockExplorer: 'https://sepolia.arbiscan.io/'
    },

    // 最新部署的合約地址 (Arbitrum Sepolia) - 2025/01/24
    CONTRACTS: {
        // 核心合約
        SPOD: '0xFa851Efe8426aD3a16fC37bC56860A6aC5733742',
        Treasury: '0xDECc5541A7Ae8Bc8e38c1E676625d28403Eb4457',
        FundraisingSale: '0xE975504D80073bEE3579236d9BF3Ce725aFCB9bD',
        RevenueSplitter: '0x7645113A136378884Ac42593CB02Ec4792779Dd1',
        
        // NFT 和碎片化合約
        AssetRegistry721: '0xe7daAC41801405ccdC64831E1d620df2a692e53d',
        VaultFactory: '0xe9Ef7bc11B5CCb02be89e5B88Bdb633342F2e79c',
        BasicKYCGate: '0x290Ea766Ca99a7adA124c2291257491A9899dA2A',
        FixedPriceFractionSale: '0xf45cA481d931003cB21D723AC56FfB42fD213f86',
        
        // 收益池
        POOLS: {
            ETH: '0x6ac1b981b4452354ad8bd156fe151bcb91252dea9ed7232af4d0e64b50c09dcf',
            SPOD: '0x9463ff7503d7c98fdb45aba4f33459d7205211b0fd0cace0537e4c5b113f5a81'
        }
    },

    // 測試投資者地址
    TEST_INVESTORS: [
        '0x43Cd10Fa65b6eDC4E0cAB4847CF181BD110E01a9', // 部署者/投資者1
        '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', // 投資者2
        '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC'  // 投資者3
    ],

    // SPOD 代幣 ABI
    SPOD_ABI: [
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
        'function unpause() external'
    ],

    // AssetRegistry721 ABI
    ASSET_REGISTRY_ABI: [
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
        'function ASSET_TYPE_LAND() external view returns (bytes32)'
    ],

    // VaultFactory ABI
    VAULT_FACTORY_ABI: [
        'function fractionalize(uint256 tokenId) external returns (address vault, address fractionToken, uint256 supply)',
        'function setUnitPrice(bytes32 assetType, uint256 priceWei) external',
        'function vaults(uint256 tokenId) external view returns (address)',
        'function fractionTokens(uint256 tokenId) external view returns (address)',
        'function hasRole(bytes32 role, address account) external view returns (bool)',
        'function OPERATOR_ROLE() external view returns (bytes32)',
        'function ADMIN_ROLE() external view returns (bytes32)',
        'function DEFAULT_ADMIN_ROLE() external view returns (bytes32)',
        'function pause() external',
        'function unpause() external'
    ],

    // BasicKYCGate ABI
    KYC_GATE_ABI: [
        'function grantKYC(address user, uint256 duration) external',
        'function revokeKYC(address user) external',
        'function isKYCed(address user) external view returns (bool)',
        'function hasRole(bytes32 role, address account) external view returns (bool)',
        'function ADMIN_ROLE() external view returns (bytes32)',
        'function DEFAULT_ADMIN_ROLE() external view returns (bytes32)',
        'function pause() external',
        'function unpause() external'
    ],

    // FundraisingSale ABI
    FUNDRAISING_SALE_ABI: [
        'function startSale(uint256 duration, uint256 maxSupply) external',
        'function endSale() external',
        'function updatePrice(uint256 newPrice) external',
        'function updateLimits(uint256 minPurchase, uint256 maxPurchase) external',
        'function buySPOD() external payable',
        'function getSaleInfo() external view returns (uint256 price, uint256 totalSold, uint256 maxSupply, bool active)',
        'function getUserPurchased(address user) external view returns (uint256)',
        'function hasRole(bytes32 role, address account) external view returns (bool)',
        'function OPERATOR_ROLE() external view returns (bytes32)',
        'function pause() external',
        'function unpause() external'
    ],

    // Treasury ABI
    TREASURY_ABI: [
        'function receiveRevenue() external payable',
        'function distributeRevenue(address token, uint256 amount) external',
        'function getBalance(address token) external view returns (uint256)',
        'function setRevenuePools(address fractionPool, address spodPool) external',
        'function hasRole(bytes32 role, address account) external view returns (bool)',
        'function TREASURER_ROLE() external view returns (bytes32)',
        'function pause() external',
        'function unpause() external'
    ],

    // RevenueSplitter ABI
    REVENUE_SPLITTER_ABI: [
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
        'function unpause() external'
    ],

    // FixedPriceFractionSale ABI
    FIXED_PRICE_SALE_ABI: [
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
        'function unpause() external'
    ],

    // 工具函數
    UTILS: {
        // 獲取網絡信息
        getNetworkInfo: async (provider) => {
            const network = await provider.getNetwork();
            const currentChainId = typeof network.chainId === 'bigint' 
                ? Number(network.chainId) 
                : Number(network.chainId);
            const targetChainId = Number(CONFIG.NETWORK.chainId);
            
            console.log('當前 Chain ID:', currentChainId, typeof currentChainId);
            console.log('目標 Chain ID:', targetChainId, typeof targetChainId);
            
            return {
                name: network.name,
                chainId: currentChainId,
                isCorrect: currentChainId === targetChainId
            };
        },

        // 檢查網絡
        checkNetwork: async (provider) => {
            const networkInfo = await CONFIG.UTILS.getNetworkInfo(provider);
            if (!networkInfo.isCorrect) {
                throw new Error(`請切換到 ${CONFIG.NETWORK.name} 測試網 (當前: ${networkInfo.chainId}, 需要: ${CONFIG.NETWORK.chainId})`);
            }
        }
    },

    // 資產類型定義（使用函數延遲計算）
    getAssetType: (type) => {
        if (typeof ethers !== 'undefined') {
            return type === 'LAND' 
                ? ethers.utils.keccak256(ethers.utils.toUtf8Bytes("LAND"))
                : ethers.utils.keccak256(ethers.utils.toUtf8Bytes("HOUSE"));
        }
        return null;
    }
};

// 將 CONFIG 對象添加到全局作用域
window.CONFIG = CONFIG;
