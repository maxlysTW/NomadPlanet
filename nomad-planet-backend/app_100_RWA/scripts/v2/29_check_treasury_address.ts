import { ethers } from "hardhat";

async function main() {
    const fixedPriceSaleAddress = "0xf45cA481d931003cB21D723AC56FfB42fD213f86";
    const expectedTreasury = "0xb87a6f8D07f86D9204aEDE40429BF244177f616D";
    
    const FixedPriceFractionSale = await ethers.getContractFactory("FixedPriceFractionSale");
    const fixedSale = FixedPriceFractionSale.attach(fixedPriceSaleAddress);
    
    const setTreasury = await fixedSale.treasury();
    
    console.log("FixedPriceFractionSale 設置的 Treasury:", setTreasury);
    console.log("預期 Treasury (V2):", expectedTreasury);
    console.log("是否匹配:", setTreasury.toLowerCase() === expectedTreasury.toLowerCase());
    
    // 檢查這個 Treasury 是否有 receiveAssetSaleRevenue 函數
    const Treasury = await ethers.getContractFactory("Treasury");
    const treasury = Treasury.attach(setTreasury);
    
    console.log("\n檢查 receiveAssetSaleRevenue 函數...");
    
    try {
        const funcFragment = treasury.interface.getFunction("receiveAssetSaleRevenue");
        console.log("✅ 函數存在");
        console.log("函數簽名:", funcFragment.format("full"));
    } catch (error: any) {
        console.log("❌ 函數不存在:", error.message);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });


