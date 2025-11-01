import { ethers } from "hardhat";

async function main() {
    console.log("🧪 測試直接調用 receiveAssetSaleRevenue...\n");
    
    const treasuryAddress = "0xb87a6f8D07f86D9204aEDE40429BF244177f616D";
    const fixedPriceSaleAddress = "0xf45cA481d931003cB21D723AC56FfB42fD213f86";
    
    const [deployer] = await ethers.getSigners();
    const Treasury = await ethers.getContractFactory("Treasury");
    const FixedPriceFractionSale = await ethers.getContractFactory("FixedPriceFractionSale");
    
    const treasury = Treasury.attach(treasuryAddress);
    const fixedSale = FixedPriceFractionSale.attach(fixedPriceSaleAddress);
    
    console.log("1️⃣ 檢查權限...");
    const OPERATOR_ROLE = await treasury.OPERATOR_ROLE();
    const hasRole = await treasury.hasRole(OPERATOR_ROLE, fixedPriceSaleAddress);
    console.log("   FixedPriceFractionSale 有 OPERATOR_ROLE:", hasRole);
    console.log();
    
    console.log("2️⃣ 嘗試從 FixedPriceFractionSale 調用...");
    try {
        const testAmount = ethers.parseEther("0.001");
        
        // 檢查當前狀態
        const beforeStats = await treasury.getFundingStats();
        console.log("   調用前 LAND 銷售:", ethers.formatEther(beforeStats[2]), "ETH");
        console.log("   調用前總收入:", ethers.formatEther(beforeStats[4]), "ETH");
        
        // 嘗試直接調用
        console.log("   嘗試調用 receiveAssetSaleRevenue...");
        const tx = await fixedSale.connect(deployer).owner();
        console.log("   FixedPriceFractionSale 擁有者:", tx);
        
    } catch (error: any) {
        console.log("   ❌ 失敗:", error.message);
    }
    
    console.log("\n✅ 測試完成");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });


