import { ethers } from "hardhat";

async function main() {
    console.log("🔍 檢查 Token #12 的狀態...\n");
    
    const assetRegistryAddress = "0xe7daAC41801405ccdC64831E1d620df2a692e53d";
    const fixedPriceSaleAddress = "0x6e385E9fA3A8Ad838d018C721Bc78dc550aaCf47";
    const tokenId = 12;
    
    const [deployer] = await ethers.getSigners();
    const AssetRegistry721 = await ethers.getContractFactory("AssetRegistry721");
    const FixedPriceFractionSale = await ethers.getContractFactory("FixedPriceFractionSale");
    
    const assetRegistry = AssetRegistry721.attach(assetRegistryAddress);
    const fixedSale = FixedPriceFractionSale.attach(fixedPriceSaleAddress);
    
    console.log("檢查 Token #12\n");
    
    // 1. 檢查是否已碎片化
    console.log("1️⃣ 檢查碎片化狀態...");
    try {
        const assetInfo = await assetRegistry.getAssetInfo(tokenId);
        console.log("   資產類型:", assetInfo.assetType);
        console.log("   成本:", ethers.formatEther(assetInfo.costWei), "ETH");
        console.log("   Vault:", assetInfo.vault);
        console.log("   碎片代幣:", assetInfo.fractionToken);
        console.log("   已碎片化:", assetInfo.fractionalized);
        
        if (assetInfo.fractionalized) {
            console.log("   ✅ 已碎片化");
        } else {
            console.log("   ⚠️  尚未碎片化");
            console.log("   💡 需要先在管理員平台執行碎片化");
        }
    } catch (error: any) {
        console.log("   ❌ 無法讀取:", error.message);
    }
    
    // 2. 檢查銷售狀態
    console.log("\n2️⃣ 檢查銷售狀態...");
    try {
        const saleInfo = await fixedSale.getSaleInfo(tokenId);
        console.log("   銷售信息:", saleInfo);
        
        if (saleInfo.active) {
            console.log("   ✅ 銷售已啟動");
            console.log("   開始時間:", new Date(Number(saleInfo.start) * 1000));
            console.log("   結束時間:", new Date(Number(saleInfo.end) * 1000));
            console.log("   價格:", ethers.formatEther(saleInfo.pricePerFraction), "ETH");
            console.log("   總量:", saleInfo.cap.toString());
            console.log("   已售:", saleInfo.sold.toString());
        } else {
            console.log("   ⚠️  銷售未啟動");
            console.log("   💡 需要在管理員平台啟動固定價格銷售");
        }
    } catch (error: any) {
        console.log("   ❌ 無法讀取銷售信息:", error.message);
    }
    
    console.log("\n💡 解決方案：");
    console.log("1. 如果尚未碎片化，先在管理員平台執行碎片化");
    console.log("2. 然後啟動固定價格銷售");
    console.log("3. 確認銷售時間設置正確");
    console.log("4. 最後在投資者平台購買");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });


