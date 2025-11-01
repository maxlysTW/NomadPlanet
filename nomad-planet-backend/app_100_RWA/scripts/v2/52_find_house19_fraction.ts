import { ethers } from "hardhat";

async function main() {
    console.log("🔍 查找 Arbitrum Sepolia 上的 HOUSE 019 碎片代幣...\n");
    
    const [deployer] = await ethers.getSigners();
    console.log("部署者:", deployer.address);
    
    // Arbitrum Sepolia 合約地址
    const assetRegistryAddress = "0xe7daAC41801405ccdC64831E1d620df2a692e53d";
    const vaultFactoryAddress = "0xAAa4c3245D69126760076EE965066900E7Efd5E4";
    
    // 獲取 AssetRegistry721 合約
    const AssetRegistryABI = [
        "function getAssetInfo(uint256 tokenId) external view returns (tuple(bytes32 assetType, uint256 costWei, address vault, address fractionToken, bool fractionalized))",
        "function ASSET_TYPE_HOUSE() external view returns (bytes32)",
        "function ASSET_TYPE_LAND() external view returns (bytes32)"
    ];
    
    const assetRegistry = await ethers.getContractAt(AssetRegistryABI, assetRegistryAddress);
    
    // 檢查 Token #19 (HOUSE 019)
    const tokenId = 19;
    console.log(`📋 檢查 Token #${tokenId} (HOUSE 019)...\n`);
    
    try {
        const assetInfo = await assetRegistry.getAssetInfo(tokenId);
        const HOUSE_TYPE = await assetRegistry.ASSET_TYPE_HOUSE();
        
        console.log("資產信息:");
        console.log("- 是否為 HOUSE:", assetInfo.assetType === HOUSE_TYPE);
        console.log("- 是否已碎片化:", assetInfo.fractionalized);
        console.log("- 碎片代幣地址:", assetInfo.fractionToken);
        
        if (assetInfo.fractionalized && assetInfo.fractionToken !== "0x0000000000000000000000000000000000000000") {
            // 獲取碎片代幣信息
            const ERC20ABI = [
                "function name() view returns (string)",
                "function symbol() view returns (string)",
                "function totalSupply() view returns (uint256)",
                "function decimals() view returns (uint8)"
            ];
            
            const fractionToken = await ethers.getContractAt(ERC20ABI, assetInfo.fractionToken);
            const name = await fractionToken.name();
            const symbol = await fractionToken.symbol();
            const supply = await fractionToken.totalSupply();
            const decimals = await fractionToken.decimals();
            
            console.log("\n✅ HOUSE 019 碎片代幣信息:");
            console.log("- 地址:", assetInfo.fractionToken);
            console.log("- 名稱:", name);
            console.log("- 符號:", symbol);
            console.log("- 總供應量:", ethers.formatUnits(supply, decimals));
            console.log("- 精度:", decimals);
            
            console.log("\n✅ 使用此地址重新部署質押池:");
            console.log(`   HouseFrac19 地址: ${assetInfo.fractionToken}`);
        } else {
            console.log("\n❌ HOUSE 019 尚未碎片化");
            console.log("   請先通過 VaultFactory 碎片化 HOUSE 019");
        }
    } catch (error: any) {
        console.error("❌ 查詢失敗:", error.message);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });

