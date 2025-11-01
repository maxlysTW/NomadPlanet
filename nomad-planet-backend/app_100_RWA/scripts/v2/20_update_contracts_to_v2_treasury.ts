import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

/**
 * 更新 FixedPriceFractionSale 和 FundraisingSale 以使用新 Treasury V2
 */
async function main() {
    console.log("🔧 更新合約以使用新 Treasury V2...\n");
    
    const [deployer] = await ethers.getSigners();
    console.log("操作者:", deployer.address);
    
    // 讀取升級記錄
    const upgradeFiles = fs.readdirSync(path.join(__dirname, "../../deployments"))
        .filter(f => f.includes("treasury-upgrade") && f.includes(".json"))
        .sort()
        .reverse();
    
    if (upgradeFiles.length === 0) {
        throw new Error("找不到 Treasury 升級記錄");
    }
    
    const upgradeFile = path.join(__dirname, "../../deployments", upgradeFiles[0]);
    const upgrade = JSON.parse(fs.readFileSync(upgradeFile, "utf-8"));
    
    console.log("📋 升級記錄:", upgradeFile);
    console.log("新 Treasury:", upgrade.newTreasury);
    
    // 讀取完整部署記錄
    const deploymentFiles = fs.readdirSync(path.join(__dirname, "../../deployments"))
        .filter(f => f.includes("complete-platform") && f.includes("arbitrumSepolia"))
        .sort()
        .reverse();
    
    const deploymentFile = path.join(__dirname, "../../deployments", deploymentFiles[0]);
    const deployment = JSON.parse(fs.readFileSync(deploymentFile, "utf-8"));
    
    console.log("\n📍 合約地址：");
    console.log("FixedPriceFractionSale:", deployment.contracts.FixedPriceFractionSale);
    console.log("FundraisingSale:", deployment.contracts.FundraisingSale);
    
    // 1. 更新 FixedPriceFractionSale 的 treasury 地址
    console.log("\n1️⃣ 更新 FixedPriceFractionSale...");
    try {
        const fixedSale = await ethers.getContractAt(
            "FixedPriceFractionSale",
            deployment.contracts.FixedPriceFractionSale
        );
        
        const tx1 = await fixedSale.setTreasury(upgrade.newTreasury);
        console.log("✅ 交易已發送:", tx1.hash);
        await tx1.wait();
        console.log("✅ FixedPriceFractionSale 已更新");
    } catch (error: any) {
        console.log("❌ 更新失敗:", error.message);
    }
    
    // 2. 授予新 Treasury OPERATOR_ROLE 給 FixedPriceFractionSale
    console.log("\n2️⃣ 授予 OPERATOR_ROLE...");
    try {
        const newTreasury = await ethers.getContractAt("Treasury", upgrade.newTreasury);
        const OPERATOR_ROLE = await newTreasury.OPERATOR_ROLE();
        
        const tx2 = await newTreasury.grantRole(
            OPERATOR_ROLE,
            deployment.contracts.FixedPriceFractionSale
        );
        console.log("✅ 授予 FixedPriceFractionSale:", tx2.hash);
        await tx2.wait();
        console.log("✅ 權限已授予");
        
        // 同時授予 FundraisingSale
        if (deployment.contracts.FundraisingSale) {
            const tx3 = await newTreasury.grantRole(
                OPERATOR_ROLE,
                deployment.contracts.FundraisingSale
            );
            console.log("✅ 授予 FundraisingSale:", tx3.hash);
            await tx3.wait();
            console.log("✅ 權限已授予");
        }
    } catch (error: any) {
        console.log("❌ 授權失敗:", error.message);
    }
    
    console.log("\n✅ 更新完成！");
    console.log("\n📝 下一步：刷新前端頁面以使用新 Treasury");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("\n❌ 更新失敗:", error);
        process.exit(1);
    });



