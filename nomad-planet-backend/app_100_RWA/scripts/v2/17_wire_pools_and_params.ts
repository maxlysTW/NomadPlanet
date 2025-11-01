import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

/**
 * 設定權限與參數
 * 授予 StakingVault 為 sHFToken/sLFToken 的 MINTER_ROLE
 * 設定豁免地址、鎖期參數
 */
async function main() {
    console.log("\n" + "=".repeat(70));
    console.log("⚙️  設定質押系統權限與參數");
    console.log("=".repeat(70) + "\n");

    const [deployer] = await ethers.getSigners();
    const network = await ethers.provider.getNetwork();

    // 讀取配置與部署記錄
    const configPath = path.join(__dirname, "../../config/tokenomics.config.json");
    const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));

    const deploymentsPath = path.join(__dirname, "../../deployments");
    const stakingFiles = fs.readdirSync(deploymentsPath)
        .filter(f => f.includes("staking-"))
        .sort()
        .reverse();
    
    if (stakingFiles.length === 0) {
        throw new Error("請先執行 16_deploy_staking_and_rewards.ts");
    }

    const stakingDeployment = JSON.parse(
        fs.readFileSync(path.join(deploymentsPath, stakingFiles[0]), "utf-8")
    );

    const baseDeployment = stakingDeployment.baseContracts;
    const stakingContracts = stakingDeployment.stakingContracts;

    console.log("📋 載入配置與部署記錄...");
    console.log();

    try {
        // ========================================
        // 1. 授予 StakingVault 為獎勵代幣的 MINTER
        // ========================================
        console.log("1️⃣ 設定 MINTER_ROLE...");

        const sHF = await ethers.getContractAt("sHFToken", stakingContracts.sHFToken);
        const sLF = await ethers.getContractAt("sLFToken", stakingContracts.sLFToken);
        const scmhVault = await ethers.getContractAt("StakingVault", stakingContracts.scmhStakingVault);
        const landVault = await ethers.getContractAt("StakingVault", stakingContracts.landStakingVault);

        const MINTER_ROLE = await sHF.MINTER_ROLE();

        // 授予 SCMH Vault 為 sHF 的 MINTER
        const tx1 = await sHF.grantRole(MINTER_ROLE, scmhVault.target);
        await tx1.wait();
        console.log("✅ SCMH Vault 已授予 sHFToken MINTER");

        // 授予 LAND Vault 為 sLF 的 MINTER
        const tx2 = await sLF.grantRole(MINTER_ROLE, landVault.target);
        await tx2.wait();
        console.log("✅ LAND Vault 已授予 sLFToken MINTER");

        console.log();

        // ========================================
        // 2. 設定豁免地址（獎勵代幣免手續費）
        // ========================================
        console.log("2️⃣ 設定豁免地址...");

        const exemptAddresses = [
            scmhVault.target,
            landVault.target,
            baseDeployment.contracts.Treasury,
            baseDeployment.contracts.RevenueSplitter,
            baseDeployment.contracts.VaultFactory,
            baseDeployment.contracts.FundraisingSale,
            baseDeployment.contracts.RevenueSplitter
        ];

        // 設定 sHFToken 豁免
        const tx3 = await sHF.batchSetExempt(exemptAddresses, true);
        await tx3.wait();
        console.log("✅ sHFToken 豁免設定完成");

        // 設定 sLFToken 豁免
        const tx4 = await sLF.batchSetExempt(exemptAddresses, true);
        await tx4.wait();
        console.log("✅ sLFToken 豁免設定完成");

        console.log();

        // ========================================
        // 3. 設定鎖期參數（從配置讀取）
        // ========================================
        console.log("3️⃣ 設定鎖期參數...");

        console.log("   SCMH: ", config.scmh.staking.lockMinMonths, "-", config.scmh.staking.lockMaxMonths, "月");
        const tx5 = await scmhVault.setLockPeriod(
            config.scmh.staking.lockMinMonths,
            config.scmh.staking.lockMaxMonths
        );
        await tx5.wait();
        console.log("✅ SCMH Vault 鎖期已設定");

        console.log("   LAND: ", config.land.staking.lockMinMonths, "-", config.land.staking.lockMaxMonths, "月");
        const tx6 = await landVault.setLockPeriod(
            config.land.staking.lockMinMonths,
            config.land.staking.lockMaxMonths
        );
        await tx6.wait();
        console.log("✅ LAND Vault 鎖期已設定");

        console.log();

        // ========================================
        // 4. 設定 TBD 參數（若有非 null 值）
        // ========================================
        console.log("4️⃣ 檢查 TBD 參數...");

        const supplyCaps = {
            sHF: config.scmh.staking.rewardTokenMaxSupply,
            sLF: config.land.staking.rewardTokenMaxSupply
        };

        if (supplyCaps.sHF !== null) {
            const cap = ethers.parseEther(supplyCaps.sHF);
            const tx7 = await sHF.setSupplyCap(cap);
            await tx7.wait();
            console.log("✅ sHFToken 供應上限:", supplyCaps.sHF);
        } else {
            console.log("ℹ️  sHFToken 供應上限: TBD (無上限)");
        }

        if (supplyCaps.sLF !== null) {
            const cap = ethers.parseEther(supplyCaps.sLF);
            const tx8 = await sLF.setSupplyCap(cap);
            await tx8.wait();
            console.log("✅ sLFToken 供應上限:", supplyCaps.sLF);
        } else {
            console.log("ℹ️  sLFToken 供應上限: TBD (無上限)");
        }

        console.log();

        // ========================================
        // 5. 授予 RevenueSplitter DEPOSITOR_ROLE（若有 Adapter）
        // ========================================
        if (stakingContracts.stakingAdapter) {
            console.log("5️⃣ 設定 Adapter 權限...");

            const adapter = await ethers.getContractAt(
                "StakingSplitterAdapter",
                stakingContracts.stakingAdapter
            );
            const revenueSplitter = await ethers.getContractAt(
                "RevenueSplitter",
                baseDeployment.contracts.RevenueSplitter
            );

            const DEPOSITOR_ROLE = await revenueSplitter.DEPOSITOR_ROLE();
            
            const tx9 = await revenueSplitter.grantRole(DEPOSITOR_ROLE, adapter.target);
            await tx9.wait();
            console.log("✅ Adapter 已授予 DEPOSITOR_ROLE");

            console.log();
        }

        // ========================================
        // 6. 顯示摘要
        // ========================================
        console.log("=".repeat(70));
        console.log("🎉 權限與參數設定完成！");
        console.log("=".repeat(70));

        console.log("\n📋 權限摘要：");
        console.log("   ✅ StakingVault → MINTER_ROLE (sHF/sLF)");
        console.log("   ✅ 系統合約 → 豁免地址");
        console.log("   ✅ 鎖期參數已設定");
        console.log("   ✅ 供應上限:", supplyCaps.sHF !== null || supplyCaps.sLF !== null ? "已設定" : "TBD");

        console.log("\n💡 下一步：");
        console.log("   1. 執行 18_sample_deposits_and_claims.ts 測試流程");
        console.log("   2. 或直接開始使用質押功能");
        console.log();

    } catch (error: any) {
        console.error("\n❌ 設定失敗:", error.message);
        throw error;
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });

