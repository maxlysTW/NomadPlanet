import { ethers } from "hardhat";

async function main() {
    console.log("📝 手動記錄已購買的 LAND 銷售...\n");
    
    const treasuryAddress = "0xb87a6f8D07f86D9204aEDE40429BF244177f616D";
    
    const [deployer] = await ethers.getSigners();
    const Treasury = await ethers.getContractFactory("Treasury");
    const treasury = Treasury.attach(treasuryAddress);
    
    console.log("操作者:", deployer.address);
    console.log("Treasury:", treasuryAddress);
    
    // 檢查當前的 LAND 銷售總額
    const currentLandSales = await treasury.landSalesTotal();
    console.log("當前 LAND 銷售總額:", ethers.formatEther(currentLandSales), "ETH\n");
    
    // 由於無法直接修改合約狀態，建議用戶：
    // 1. 重新創建銷售使用新的 Treasury
    // 2. 或者接受這筆資金已經計入總收入
    
    console.log("💡 建議方案：");
    console.log("1. 停止當前 LAND #11 的銷售");
    console.log("2. 重新創建銷售，確保使用正確的 Treasury 地址");
    console.log("3. 這樣未來購買會正確記錄到 landSalesTotal");
    console.log("\n或者：");
    console.log("4. 將已購買的 0.001 ETH 視為總收入的一部分");
    console.log("5. 繼續使用修正後的銷售，未來的購買會正確記錄");
    
    console.log("\n📋 檢查未來購買是否會正確記錄：");
    console.log("- FixedPriceFractionSale 是否已授予 OPERATOR_ROLE");
    console.log("- Treasury 地址是否正確");
    console.log("- 新購買是否觸發 AssetSaleReceived 事件");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });


