import { ethers } from "hardhat";

async function main() {
    console.log("🔍 比較餘額變化以診斷問題...\n");
    
    const treasuryAddress = "0xb87a6f8D07f86D9204aEDE40429BF244177f616D";
    const fixedPriceSaleAddress = "0xf45cA481d931003cB21D723AC56FfB42fD213f86";
    
    const [deployer] = await ethers.getSigners();
    const Treasury = await ethers.getContractFactory("Treasury");
    const FixedPriceFractionSale = await ethers.getContractFactory("FixedPriceFractionSale");
    
    const treasury = Treasury.attach(treasuryAddress);
    const fixedSale = FixedPriceFractionSale.attach(fixedPriceSaleAddress);
    
    console.log("1️⃣ 檢查 Treasury 餘額...");
    const balance = await ethers.provider.getBalance(treasuryAddress);
    console.log(`   實際餘額: ${ethers.formatEther(balance)} ETH\n`);
    
    console.log("2️⃣ 檢查 getFundingStats...");
    const [spodFundraising, scmhSales, landSales, rentalRevenue, totalReceived, totalSpent, available] = 
        await treasury.getFundingStats();
    
    console.log(`   totalETHReceived: ${ethers.formatEther(totalReceived)} ETH`);
    console.log(`   landSalesTotal: ${ethers.formatEther(landSales)} ETH`);
    console.log(`   scmhSalesTotal: ${ethers.formatEther(scmhSales)} ETH`);
    console.log(`   Treasury.balance: ${ethers.formatEther(available)} ETH\n`);
    
    // 檢查餘額是否匹配
    if (balance === available) {
        console.log("   ✅ Treasury 餘額與 getFundingStats 返回的 available 匹配");
    } else {
        console.log("   ⚠️  餘額不匹配");
    }
    
    // 計算差異（總收入 - 已分類收入）
    const difference = totalReceived - landSales - scmhSales - spodFundraising - rentalRevenue;
    console.log(`   未分類收入: ${ethers.formatEther(difference)} ETH`);
    console.log("   （這應該接近 0.001 ETH，即最近的購買金額）\n");
    
    console.log("3️⃣ 診斷結論：");
    if (difference > 0n) {
        console.log("   ⚠️  發現未分類的收入，說明資金是通過 receive() 進入的");
        console.log("   而不是通過 receiveAssetSaleRevenue()");
        console.log("\n   可能原因：");
        console.log("   1. FixedPriceFractionSale 的 call 失敗，但沒有 revert");
        console.log("   2. Treasury 地址配置錯誤");
        console.log("   3. receiveAssetSaleRevenue 函數沒有正確更新 landSalesTotal");
    }
    
    console.log("\n4️⃣ 建議解決方案：");
    console.log("   手動將這筆資金記錄到 LAND 銷售");
    console.log("   或檢查為什麼 receiveAssetSaleRevenue 沒有被調用");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });

