import { ethers, network } from "hardhat";

/**
 * 檢查最近的事件日誌
 */
async function main() {
    console.log("🔍 檢查最近的事件日誌...\n");
    
    const [deployer] = await ethers.getSigners();
    console.log("操作者:", deployer.address);
    
    const treasuryAddress = "0xb87a6f8D07f86D9204aEDE40429BF244177f616D";
    const fixedPriceSaleAddress = "0xf45cA481d931003cB21D723AC56FfB42fD213f86";
    
    // 獲取合約實例
    const Treasury = await ethers.getContractFactory("Treasury");
    const treasury = Treasury.attach(treasuryAddress);
    
    // 使用 hardhat network
    const provider = ethers.provider;
    const latestBlock = await provider.getBlockNumber();
    const fromBlock = Math.max(0, latestBlock - 500);
    
    console.log(`檢查區塊 ${fromBlock} 到 ${latestBlock}\n`);
    
    // 1. 檢查 AssetSaleReceived 事件
    console.log("1️⃣ 檢查 AssetSaleReceived 事件...");
    try {
        const filter = treasury.filters.AssetSaleReceived();
        
        const events = await treasury.queryFilter(filter, fromBlock, latestBlock);
        console.log(`   找到 ${events.length} 個 AssetSaleReceived 事件`);
        
        for (const event of events) {
            const [assetType, from, amount, reason] = event.args as any[];
            const assetTypeName = assetType === 0 ? 'SCMH' : 'LAND';
            console.log(`   - ${assetTypeName}: ${ethers.formatEther(amount)} ETH`);
            console.log(`     發送者: ${from}`);
            console.log(`     原因: ${reason}`);
            console.log(`     區塊: ${event.blockNumber}`);
            console.log();
        }
    } catch (error: any) {
        console.log("   ❌ 無法查詢事件:", error.message);
    }
    
    // 2. 檢查當前財務統計
    console.log("2️⃣ 當前財務統計...");
    try {
        const [spodFundraising, scmhSales, landSales, rentalRevenue, totalReceived, totalSpent, available] = 
            await treasury.getFundingStats();
        
        console.log(`   LAND 銷售總額: ${ethers.formatEther(landSales)} ETH`);
        console.log(`   總收入: ${ethers.formatEther(totalReceived)} ETH`);
        console.log(`   可用餘額: ${ethers.formatEther(available)} ETH`);
        
        if (landSales > 0n) {
            console.log("   ✅ 有 LAND 銷售記錄");
        } else {
            console.log("   ⚠️  沒有 LAND 銷售記錄");
        }
    } catch (error: any) {
        console.log("   ❌ 無法讀取:", error.message);
    }
    
    console.log("\n✅ 檢查完成！");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("\n❌ 檢查失敗:", error);
        process.exit(1);
    });

