import { ethers } from "hardhat";

async function main() {
    console.log("🧪 測試直接調用 receiveAssetSaleRevenue...\n");
    
    const treasuryAddress = "0xb87a6f8D07f86D9204aEDE40429BF244177f616D";
    const fixedPriceSaleAddress = "0xf45cA481d931003cB21D723AC56FfB42fD213f86";
    
    const [deployer] = await ethers.getSigners();
    const Treasury = await ethers.getContractFactory("Treasury");
    const treasury = Treasury.attach(treasuryAddress);
    
    console.log("操作者:", deployer.address);
    console.log("Treasury:", treasuryAddress);
    
    console.log("\n1️⃣ 嘗試手動調用 receiveAssetSaleRevenue...");
    
    const testAmount = ethers.parseEther("0.0001"); // 很小的測試金額
    const assetType = 1; // LAND
    const reason = "Test manual recording";
    
    try {
        console.log("   發送測試金額:", ethers.formatEther(testAmount), "ETH");
        console.log("   assetType:", assetType, "(LAND)");
        
        const beforeStats = await treasury.getFundingStats();
        console.log("   調用前 LAND 銷售總額:", ethers.formatEther(beforeStats[2]), "ETH");
        
        const tx = await treasury.receiveAssetSaleRevenue(assetType, reason, {
            value: testAmount
        });
        
        console.log("   交易 Hash:", tx.hash);
        await tx.wait();
        
        console.log("   ✅ 調用成功！");
        
        const afterStats = await treasury.getFundingStats();
        console.log("   調用後 LAND 銷售總額:", ethers.formatEther(afterStats[2]), "ETH");
        
    } catch (error: any) {
        console.log("   ❌ 調用失敗:", error.message);
        
        if (error.reason) {
            console.log("   原因:", error.reason);
        }
    }
    
    console.log("\n📝 結論：");
    console.log("   如果能手動調用成功，說明問題在 FixedPriceFractionSale");
    console.log("   如果不能調用，說明問題在 Treasury 的權限或邏輯");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });


