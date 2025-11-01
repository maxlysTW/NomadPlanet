import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

/**
 * 升級 Treasury 合約到 V2，支持資產銷售收入管理
 */
async function main() {
    console.log("🚀 升級 Treasury 合約以支持資產銷售路由...\n");
    
    const [deployer] = await ethers.getSigners();
    console.log("部署者:", deployer.address);
    
    const balance = await ethers.provider.getBalance(deployer.address);
    console.log("部署者餘額:", ethers.formatEther(balance), "ETH\n");
    
    // 讀取現有部署資訊
    const deploymentFiles = fs.readdirSync(path.join(__dirname, "../../deployments"))
        .filter(f => f.includes("complete-platform") && f.includes("arbitrumSepolia"))
        .sort()
        .reverse();
    
    if (deploymentFiles.length === 0) {
        throw new Error("找不到部署記錄文件");
    }
    
    const deploymentFile = path.join(__dirname, "../../deployments", deploymentFiles[0]);
    const deployment = JSON.parse(fs.readFileSync(deploymentFile, "utf-8"));
    
    console.log("📋 讀取部署文件:", deploymentFile);
    console.log("現有 Treasury 地址:", deployment.contracts.Treasury);
    console.log("現有 Fraction Pool:", deployment.contracts.revenuePoolFraction);
    console.log("現有 SPOD Pool:", deployment.contracts.revenuePoolSpod, "\n");
    
    // 1. 部署新版 Treasury
    console.log("📦 部署新版 Treasury V2...");
    const Treasury = await ethers.getContractFactory("Treasury");
    const newTreasury = await Treasury.deploy(deployer.address, deployer.address);
    await newTreasury.waitForDeployment();
    
    const newTreasuryAddress = await newTreasury.getAddress();
    console.log("✅ 新 Treasury 已部署:", newTreasuryAddress);
    
    // 2. 設定收益池地址
    console.log("\n🔧 設定收益池地址...");
    const oldTreasury = await ethers.getContractAt("Treasury", deployment.contracts.Treasury);
    
    let fractionPool = deployment.contracts.revenuePoolFraction || deployment.contracts.FractionPool || "0x0000000000000000000000000000000000000000";
    let spodPool = deployment.contracts.revenuePoolSpod || deployment.contracts.SPODPool || "0x0000000000000000000000000000000000000000";
    
    // 如果池地址為零，嘗試從舊 Treasury 讀取
    if (fractionPool === "0x0000000000000000000000000000000000000000" || spodPool === "0x0000000000000000000000000000000000000000") {
        try {
            const [oldFraction, oldSpod] = await Promise.all([
                oldTreasury.revenuePoolFraction(),
                oldTreasury.revenuePoolSpod()
            ]);
            if (oldFraction !== "0x0000000000000000000000000000000000000000") {
                fractionPool = oldFraction;
            }
            if (oldSpod !== "0x0000000000000000000000000000000000000000") {
                spodPool = oldSpod;
            }
        } catch (e) {
            console.log("⚠️  無法從舊 Treasury 讀取池地址，將使用零地址");
        }
    }
    
    console.log("Fraction Pool:", fractionPool);
    console.log("SPOD Pool:", spodPool);
    
    if (fractionPool !== "0x0000000000000000000000000000000000000000" && 
        spodPool !== "0x0000000000000000000000000000000000000000") {
        await newTreasury.setRevenuePools(fractionPool, spodPool);
        console.log("✅ 收益池地址已設定");
    } else {
        console.log("⚠️  收益池地址為零，請手動設定");
    }
    
    // 3. 查詢舊 Treasury 餘額
    const oldBalance = await ethers.provider.getBalance(deployment.contracts.Treasury);
    console.log("\n💰 舊 Treasury 餘額:", ethers.formatEther(oldBalance), "ETH");
    
    // 4. 保存部署資訊
    const upgradeRecord = {
        network: deployment.network,
        chainId: deployment.chainId,
        deployer: deployer.address,
        timestamp: new Date().toISOString(),
        oldTreasury: deployment.contracts.Treasury,
        newTreasury: newTreasuryAddress,
        fractionPool: fractionPool,
        spodPool: spodPool,
        oldBalance: oldBalance.toString(),
        upgradeNote: "V2 upgrade with asset sale routing support",
        nextSteps: [
            "授予新 Treasury OPERATOR_ROLE 給 FixedPriceFractionSale",
            "授予新 Treasury OPERATOR_ROLE 給 FundraisingSale",
            "更新 FixedPriceFractionSale 的 treasury 地址",
            "更新 FundraisingSale 的 treasury 地址",
            "將舊 Treasury 餘額轉移到新 Treasury（可選）"
        ]
    };
    
    const outputPath = path.join(__dirname, `../../deployments/treasury-upgrade-${Date.now()}.json`);
    fs.writeFileSync(outputPath, JSON.stringify(upgradeRecord, null, 2));
    
    console.log("\n📝 部署資訊已保存:", outputPath);
    
    console.log("\n✅ 升級完成！");
    console.log("\n⚠️  請手動執行以下步驟：");
    console.log("1. 更新前端配置中的 Treasury 地址:", newTreasuryAddress);
    console.log("2. 更新 FixedPriceFractionSale 的 treasury 地址");
    console.log("3. 更新 FundraisingSale 的 treasury 地址");
    console.log("4. 授予新 Treasury OPERATOR_ROLE 權限");
    console.log("5. 將舊 Treasury 的餘額轉移到新 Treasury");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("\n❌ 部署失敗:", error);
        process.exit(1);
    });



