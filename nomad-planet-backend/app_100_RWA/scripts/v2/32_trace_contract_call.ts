import { ethers } from "hardhat";

async function main() {
    console.log("🔍 追蹤合約調用以診斷問題...\n");
    
    const treasuryAddress = "0xb87a6f8D07f86D9204aEDE40429BF244177f616D";
    const fixedPriceSaleAddress = "0xf45cA481d931003cB21D723AC56FfB42fD213f86";
    
    const [deployer] = await ethers.getSigners();
    const Treasury = await ethers.getContractFactory("Treasury");
    const FixedPriceFractionSale = await ethers.getContractFactory("FixedPriceFractionSale");
    
    const treasury = Treasury.attach(treasuryAddress);
    const fixedSale = FixedPriceFractionSale.attach(fixedPriceSaleAddress);
    
    console.log("1️⃣ 檢查 FixedPriceFractionSale 設置的 Treasury...");
    const setTreasury = await fixedSale.treasury();
    console.log("   設置的地址:", setTreasury);
    console.log("   預期地址:", treasuryAddress);
    console.log();
    
    console.log("2️⃣ 檢查 sale.treasury 變數（對於 tokenId 11）...");
    try {
        const saleInfo = await fixedSale.getSaleInfo(11);
        console.log("   銷售信息:", saleInfo);
        
        if (saleInfo.treasury) {
            console.log("   銷售的 treasury:", saleInfo.treasury);
            console.log("   與設定的 treasury 一致:", saleInfo.treasury.toLowerCase() === treasuryAddress.toLowerCase());
        }
    } catch (error: any) {
        console.log("   ❌ 無法讀取:", error.message);
    }
    console.log();
    
    console.log("3️⃣ 診斷：");
    console.log("   如果 sale.treasury 不是最新的 Treasury V2 地址，");
    console.log("   資金會被發送到舊的 Treasury，然後通過 fallback 進入新 Treasury。");
    console.log("   這會導致 landSalesTotal 不更新。");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });


