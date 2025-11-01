import { ethers } from "hardhat";

/**
 * 授予新 Treasury V2 權限給相關合約
 */
async function main() {
    console.log("🔐 授予新 Treasury V2 權限...\n");
    
    const [deployer] = await ethers.getSigners();
    console.log("操作者:", deployer.address);
    
    // 合約地址
    const newTreasuryAddress = "0xb87a6f8D07f86D9204aEDE40429BF244177f616D";
    const fixedPriceSaleAddress = "0xf45cA481d931003cB21D723AC56FfB42fD213f86"; // 從前端配置
    const fundraisingSaleAddress = "0xE975504D80073bEE3579236d9BF3Ce725aFCB9bD";
    
    console.log("新 Treasury:", newTreasuryAddress);
    console.log("FixedPriceFractionSale:", fixedPriceSaleAddress);
    console.log("FundraisingSale:", fundraisingSaleAddress, "\n");
    
    // 1. 授予 OPERATOR_ROLE
    const newTreasury = await ethers.getContractAt("Treasury", newTreasuryAddress);
    const OPERATOR_ROLE = await newTreasury.OPERATOR_ROLE();
    
    console.log("1️⃣ 授予權限給 FixedPriceFractionSale...");
    try {
        const tx1 = await newTreasury.grantRole(OPERATOR_ROLE, fixedPriceSaleAddress);
        console.log("   交易 Hash:", tx1.hash);
        await tx1.wait();
        console.log("   ✅ 權限已授予\n");
    } catch (error: any) {
        console.log("   ❌ 失敗:", error.message, "\n");
    }
    
    console.log("2️⃣ 授予權限給 FundraisingSale...");
    try {
        const tx2 = await newTreasury.grantRole(OPERATOR_ROLE, fundraisingSaleAddress);
        console.log("   交易 Hash:", tx2.hash);
        await tx2.wait();
        console.log("   ✅ 權限已授予\n");
    } catch (error: any) {
        console.log("   ❌ 失敗:", error.message, "\n");
    }
    
    // 2. 更新 FixedPriceFractionSale 的 treasury
    console.log("3️⃣ 更新 FixedPriceFractionSale 的 treasury 地址...");
    try {
        const fixedSale = await ethers.getContractAt("FixedPriceFractionSale", fixedPriceSaleAddress);
        const tx3 = await fixedSale.setTreasury(newTreasuryAddress);
        console.log("   交易 Hash:", tx3.hash);
        await tx3.wait();
        console.log("   ✅ 地址已更新\n");
    } catch (error: any) {
        console.log("   ❌ 失敗:", error.message, "\n");
    }
    
    console.log("✅ 權限配置完成！");
    console.log("\n📝 現在可以測試新功能：");
    console.log("1. 打開前端頁面刷新統計");
    console.log("2. 測試購買碎片/SPOD");
    console.log("3. 測試手動分配資金");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("\n❌ 配置失敗:", error);
        process.exit(1);
    });



