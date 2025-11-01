import { ethers } from "hardhat";

async function main() {
    console.log("🔍 查找已部署的碎片代幣...\n");
    
    const [deployer] = await ethers.getSigners();
    
    // VaultFactory 地址
    const vaultFactoryAddress = "0xAAa4c3245D69126760076EE965066900E7Efd5E4";
    
    // 獲取 VaultFactory 合約
    const VaultFactoryABI = [
        "function fractionalize(uint256 tokenId) external returns (address vault, address fractionToken, uint256 supply)",
        "function vaults(uint256 tokenId) view returns (address)",
        "function fractionTokens(uint256 tokenId) view returns (address)",
        "function setUnitPrice(bytes32 assetType, uint256 priceWei) external"
    ];
    
    const vaultFactory = await ethers.getContractAt(VaultFactoryABI, vaultFactoryAddress);
    
    console.log("📋 檢查 Token #1-#20 的碎片化狀態\n");
    
    const foundTokens = [];
    
    for (let i = 1; i <= 20; i++) {
        try {
            const fractionToken = await vaultFactory.fractionTokens(i);
            
            if (fractionToken !== "0x0000000000000000000000000000000000000000") {
                // 獲取代幣信息
                const ERC20ABI = [
                    "function name() view returns (string)",
                    "function symbol() view returns (string)",
                    "function totalSupply() view returns (uint256)"
                ];
                
                const token = await ethers.getContractAt(ERC20ABI, fractionToken);
                const name = await token.name();
                const symbol = await token.symbol();
                const supply = await token.totalSupply();
                
                foundTokens.push({
                    tokenId: i,
                    fractionToken: fractionToken,
                    name: name,
                    symbol: symbol,
                    totalSupply: ethers.formatEther(supply)
                });
                
                console.log(`✅ Token #${i}:`);
                console.log(`   - 碎片代幣: ${fractionToken}`);
                console.log(`   - 名稱: ${name}`);
                console.log(`   - 符號: ${symbol}`);
                console.log(`   - 總供應量: ${ethers.formatEther(supply)}`);
                console.log();
            }
        } catch (error) {
            // Token 尚未碎片化
        }
    }
    
    if (foundTokens.length > 0) {
        console.log("\n📊 總結:");
        console.log(`找到 ${foundTokens.length} 個已碎片化的代幣\n`);
        
        // 分類 HOUSE 和 LAND
        const houseTokens = foundTokens.filter(t => t.symbol.startsWith("HF") || t.name.includes("House"));
        const landTokens = foundTokens.filter(t => t.symbol.startsWith("LF") || t.name.includes("Land"));
        
        if (houseTokens.length > 0) {
            console.log("🏠 HOUSE 代幣:");
            houseTokens.forEach(t => {
                console.log(`   Token #${t.tokenId}: ${t.fractionToken}`);
            });
        }
        
        if (landTokens.length > 0) {
            console.log("\n🌍 LAND 代幣:");
            landTokens.forEach(t => {
                console.log(`   Token #${t.tokenId}: ${t.fractionToken}`);
            });
        }
        
        console.log("\n💡 建議使用第一個代幣作為質押代幣地址");
        if (houseTokens.length > 0) {
            console.log(`   HouseFrac 地址: ${houseTokens[0].fractionToken}`);
        }
        if (landTokens.length > 0) {
            console.log(`   LandFrac 地址: ${landTokens[0].fractionToken}`);
        }
    } else {
        console.log("❌ 未找到已碎片化的代幣");
        console.log("   請先通過 VaultFactory 碎片化一些 NFT");
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });


