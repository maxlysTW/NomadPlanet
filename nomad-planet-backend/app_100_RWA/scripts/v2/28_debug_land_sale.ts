import { ethers } from "hardhat";

/**
 * 調試 LAND 銷售問題
 */
async function main() {
    console.log("🐛 調試 LAND 銷售問題...\n");
    
    const [deployer] = await ethers.getSigners();
    console.log("操作者:", deployer.address);
    
    const treasuryAddress = "0xb87a6f8D07f86D9204aEDE40429BF244177f616D";
    const fixedPriceSaleAddress = "0xf45cA481d931003cB21D723AC56FfB42fD213f86";
    
    // 獲取合約實例
    const Treasury = await ethers.getContractFactory("Treasury");
    const FixedPriceFractionSale = await ethers.getContractFactory("FixedPriceFractionSale");
    
    const treasury = Treasury.attach(treasuryAddress);
    const fixedSale = FixedPriceFractionSale.attach(fixedPriceSaleAddress);
    
    // 1. 檢查 treasury 地址
    console.log("1️⃣ 檢查 FixedPriceFractionSale 的 Treasury 地址...");
    const setTreasuryAddress = await fixedSale.treasury();
    console.log("   設置的地址:", setTreasuryAddress);
    console.log("   預期地址:", treasuryAddress);
    
    if (setTreasuryAddress.toLowerCase() === treasuryAddress.toLowerCase()) {
        console.log("   ✅ 地址正確");
    } else {
        console.log("   ❌ 地址不匹配！需要更新");
    }
    console.log();
    
    // 2. 測試 receiveAssetSaleRevenue 是否能成功調用
    console.log("2️⃣ 測試 receiveAssetSaleRevenue 函數...");
    try {
        // 獲取測試金額
        const testAmount = ethers.parseEther("0.001");
        
        console.log("   嘗試調用 receiveAssetSaleRevenue...");
        const tx = await fixedSale.connect(deployer).buyExact(
            11,
            1,
            testAmount,
            { value: testAmount }
        );
        
        console.log("   交易 Hash:", tx.hash);
        const receipt = await tx.wait();
        console.log("   ✅ 交易成功");
        
        // 檢查事件
        const events = receipt.logs;
        console.log(`   生成 ${events.length} 個事件`);
        
    } catch (error: any) {
        console.log("   ❌ 調用失敗:", error.message);
        if (error.reason) {
            console.log("   原因:", error.reason);
        }
    }
    console.log();
    
    // 3. 檢查 Treasury 當前餘額和統計
    console.log("3️⃣ 當前 Treasury 狀態...");
    const balance = await ethers.provider.getBalance(treasuryAddress);
    console.log("   餘額:", ethers.formatEther(balance), "ETH");
    
    const [spodFundraising, scmhSales, landSales, rentalRevenue, totalReceived, totalSpent, available] = 
        await treasury.getFundingStats();
    
    console.log("   LAND 銷售:", ethers.formatEther(landSales), "ETH");
    console.log("   總收入:", ethers.formatEther(totalReceived), "ETH");
    console.log();
    
    console.log("✅ 調試完成！");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("\n❌ 調試失敗:", error);
        process.exit(1);
    });


