import { ethers } from "hardhat";

/**
 * 驗證 LAND 銷售權限和配置
 */
async function main() {
    console.log("🔍 驗證 LAND 銷售權限和配置...\n");
    
    const [deployer] = await ethers.getSigners();
    console.log("操作者:", deployer.address);
    
    // 合約地址
    const treasuryAddress = "0xb87a6f8D07f86D9204aEDE40429BF244177f616D";
    const fixedPriceSaleAddress = "0xf45cA481d931003cB21D723AC56FfB42fD213f86";
    
    console.log("Treasury:", treasuryAddress);
    console.log("FixedPriceFractionSale:", fixedPriceSaleAddress, "\n");
    
    // 獲取合約實例
    const Treasury = await ethers.getContractFactory("Treasury");
    const FixedPriceFractionSale = await ethers.getContractFactory("FixedPriceFractionSale");
    
    const treasury = Treasury.attach(treasuryAddress);
    const fixedSale = FixedPriceFractionSale.attach(fixedPriceSaleAddress);
    
    // 1. 檢查 OPERATOR_ROLE
    console.log("1️⃣ 檢查 OPERATOR_ROLE 權限...");
    const OPERATOR_ROLE = await treasury.OPERATOR_ROLE();
    const hasOperatorRole = await treasury.hasRole(OPERATOR_ROLE, fixedPriceSaleAddress);
    console.log("   FixedPriceFractionSale 是否有 OPERATOR_ROLE:", hasOperatorRole);
    
    if (!hasOperatorRole) {
        console.log("   ⚠️  需要授予 OPERATOR_ROLE");
    } else {
        console.log("   ✅ 已有 OPERATOR_ROLE");
    }
    console.log();
    
    // 2. 檢查 Treasury 地址
    console.log("2️⃣ 檢查 FixedPriceFractionSale 的 Treasury 地址...");
    const saleTreasuryAddress = await fixedSale.treasury();
    console.log("   設置的 Treasury 地址:", saleTreasuryAddress);
    console.log("   預期的 Treasury 地址:", treasuryAddress);
    
    if (saleTreasuryAddress.toLowerCase() === treasuryAddress.toLowerCase()) {
        console.log("   ✅ Treasury 地址正確");
    } else {
        console.log("   ⚠️  Treasury 地址不匹配");
    }
    console.log();
    
    // 3. 檢查 LAND 銷售總額
    console.log("3️⃣ 檢查 LAND 銷售總額...");
    try {
        const landSalesTotal = await treasury.landSalesTotal();
        const landSalesETH = ethers.formatEther(landSalesTotal);
        console.log("   當前 LAND 銷售總額:", landSalesETH, "ETH");
        
        if (landSalesTotal > 0n) {
            console.log("   ✅ 已有 LAND 銷售記錄");
        } else {
            console.log("   ℹ️  尚未有 LAND 銷售記錄");
        }
    } catch (error: any) {
        console.log("   ❌ 無法讀取:", error.message);
    }
    console.log();
    
    // 4. 檢查所有統計數據
    console.log("4️⃣ 檢查完整財務統計...");
    try {
        const [spodFundraising, scmhSales, landSales, rentalRevenue, totalReceived, totalSpent, available] = 
            await treasury.getFundingStats();
        
        console.log("   SPOD 募資總額:", ethers.formatEther(spodFundraising), "ETH");
        console.log("   SCMH 銷售總額:", ethers.formatEther(scmhSales), "ETH");
        console.log("   LAND 銷售總額:", ethers.formatEther(landSales), "ETH");
        console.log("   租金收益總額:", ethers.formatEther(rentalRevenue), "ETH");
        console.log("   總收入:", ethers.formatEther(totalReceived), "ETH");
        console.log("   總支出:", ethers.formatEther(totalSpent), "ETH");
        console.log("   可用餘額:", ethers.formatEther(available), "ETH");
    } catch (error: any) {
        console.log("   ❌ 無法讀取:", error.message);
    }
    console.log();
    
    // 5. 檢查合約是否暫停
    console.log("5️⃣ 檢查合約暫停狀態...");
    try {
        const isPaused = await treasury.paused();
        console.log("   Treasury 是否暫停:", isPaused);
        
        if (!isPaused) {
            console.log("   ✅ Treasury 正常運行");
        } else {
            console.log("   ⚠️  Treasury 被暫停");
        }
    } catch (error: any) {
        console.log("   ❌ 無法讀取:", error.message);
    }
    console.log();
    
    // 6. 建議
    console.log("📝 建議：");
    if (!hasOperatorRole) {
        console.log("   1. 授予 FixedPriceFractionSale OPERATOR_ROLE");
    }
    if (saleTreasuryAddress.toLowerCase() !== treasuryAddress.toLowerCase()) {
        console.log("   2. 更新 FixedPriceFractionSale 的 Treasury 地址");
    }
    
    console.log("\n✅ 驗證完成！");
    console.log("\n💡 下一步：");
    console.log("1. 如果缺少權限，請運行授權腳本");
    console.log("2. 測試購買 LAND 碎片");
    console.log("3. 檢查事件日誌確認資金流向");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("\n❌ 驗證失敗:", error);
        process.exit(1);
    });

