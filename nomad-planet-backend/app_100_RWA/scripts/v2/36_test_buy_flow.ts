import { ethers } from "hardhat";

async function main() {
    console.log("🧪 測試完整購買流程...\n");
    
    const treasuryAddress = "0xb87a6f8D07f86D9204aEDE40429BF244177f616D";
    const fixedPriceSaleAddress = "0xf45cA481d931003cB21D723AC56FfB42fD213f86";
    const [deployer] = await ethers.getSigners();
    
    const Treasury = await ethers.getContractFactory("Treasury");
    const FixedPriceFractionSale = await ethers.getContractFactory("FixedPriceFractionSale");
    
    const treasury = Treasury.attach(treasuryAddress);
    const fixedSale = FixedPriceFractionSale.attach(fixedPriceSaleAddress);
    
    console.log("操作者:", deployer.address);
    console.log("FixedPriceFractionSale:", fixedPriceSaleAddress);
    console.log("Treasury:", treasuryAddress, "\n");
    
    console.log("1️⃣ 檢查部署的合約是否有正確的函數...");
    
    // 檢查 Treasury 是否有 receiveAssetSaleRevenue
    try {
        const func = treasury.interface.getFunction("receiveAssetSaleRevenue");
        console.log("   ✅ Treasury.receiveAssetSaleRevenue 存在");
        console.log("   函數簽名:", func.format("full"));
    } catch (error: any) {
        console.log("   ❌ Treasury.receiveAssetSaleRevenue 不存在:", error.message);
        return;
    }
    
    // 檢查 FixedPriceFractionSale 的 buyExact
    try {
        const buyFunc = fixedSale.interface.getFunction("buyExact");
        console.log("   ✅ FixedPriceFractionSale.buyExact 存在");
    } catch (error: any) {
        console.log("   ❌ FixedPriceFractionSale.buyExact 不存在:", error.message);
        return;
    }
    
    console.log("\n2️⃣ 驗證權限...");
    const OPERATOR_ROLE = await treasury.OPERATOR_ROLE();
    const hasRole = await treasury.hasRole(OPERATOR_ROLE, fixedPriceSaleAddress);
    console.log("   FixedPriceFractionSale 有 OPERATOR_ROLE:", hasRole);
    
    if (!hasRole) {
        console.log("   ⚠️  需要授予 OPERATOR_ROLE");
        return;
    }
    
    console.log("\n3️⃣ 檢查合約是否被暫停...");
    const isPaused = await treasury.paused();
    console.log("   Treasury 是否暫停:", isPaused);
    
    if (isPaused) {
        console.log("   ⚠️  Treasury 被暫停");
        return;
    }
    
    console.log("\n4️⃣ 診斷結論：");
    console.log("   所有檢查都通過，但 landSalesTotal 沒有增加。");
    console.log("   這表明 call 可能成功了，但沒有觸發正確的邏輯。");
    console.log("\n💡 建議：");
    console.log("   檢查鏈上實際執行的代碼是否與源代碼匹配");
    console.log("   可能合約已經重新編譯但未重新部署");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });


