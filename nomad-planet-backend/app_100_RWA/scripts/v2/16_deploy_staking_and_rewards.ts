import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

/**
 * 部署質押系統與獎勵代幣
 * 包含：sHFToken, sLFToken, StakingVault (SCMH), StakingVault (LAND), StakingSplitterAdapter
 */
async function main() {
    console.log("\n" + "=".repeat(70));
    console.log("🚀 部署質押系統與獎勵代幣");
    console.log("=".repeat(70) + "\n");

    const [deployer] = await ethers.getSigners();
    console.log("📍 部署者地址:", deployer.address);
    
    const balance = await ethers.provider.getBalance(deployer.address);
    console.log("💰 部署者餘額:", ethers.formatEther(balance), "ETH\n");

    const network = await ethers.provider.getNetwork();
    console.log("🌐 網路:", network.name, "Chain ID:", network.chainId.toString());
    console.log();

    // 讀取配置檔
    const configPath = path.join(__dirname, "../../config/tokenomics.config.json");
    const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));
    console.log("📋 已讀取配置檔案:", configPath);

    // 載入已部署的合約地址
    const deploymentsPath = path.join(__dirname, "../../deployments");
    let existingDeployment: any = null;
    
    const deploymentFiles = fs.readdirSync(deploymentsPath);
    const latestFile = deploymentFiles
        .filter(f => f.includes("complete-platform"))
        .sort()
        .pop();
    
    if (latestFile) {
        const latestPath = path.join(deploymentsPath, latestFile);
        existingDeployment = JSON.parse(fs.readFileSync(latestPath, "utf-8"));
        console.log("📦 載入最新部署:", latestFile);
    }

    if (!existingDeployment) {
        throw new Error("請先部署基礎平台（執行 15_deploy_complete_platform.ts）");
    }

    // 部署記錄
    const deployment: any = {
        network: network.name,
        chainId: network.chainId.toString(),
        deployer: deployer.address,
        timestamp: new Date().toISOString(),
        baseContracts: existingDeployment,
        stakingContracts: {}
    };

    try {
        // ========================================
        // 1. 部署 sHFToken (SCMH 質押獎勵代幣)
        // ========================================
        console.log("1️⃣ 部署 sHFToken...");
        const sHF = await ethers.getContractFactory("sHFToken");
        const shfToken = await sHF.deploy(
            existingDeployment.contracts.BasicKYCGate,
            deployer.address
        );
        await shfToken.waitForDeployment();
        const shfAddress = await shfToken.getAddress();
        console.log("✅ sHFToken:", shfAddress);
        deployment.stakingContracts.sHFToken = shfAddress;

        // ========================================
        // 2. 部署 sLFToken (LAND 質押獎勵代幣)
        // ========================================
        console.log("\n2️⃣ 部署 sLFToken...");
        const sLF = await ethers.getContractFactory("sLFToken");
        const slfToken = await sLF.deploy(
            existingDeployment.contracts.BasicKYCGate,
            deployer.address
        );
        await slfToken.waitForDeployment();
        const slfAddress = await slfToken.getAddress();
        console.log("✅ sLFToken:", slfAddress);
        deployment.stakingContracts.sLFToken = slfAddress;

        // ========================================
        // 3. 部署 StakingVault (SCMH Pool)
        // ========================================
        console.log("\n3️⃣ 部署 StakingVault (SCMH)...");
        
        // 注意：需要先知道質押代幣地址（通常從 VaultFactory 查詢）
        // 這裡先假設需手動輸入或從部署記錄獲取
        const scmhStakingTokenAddress = "0x..."; // TODO: 從實際部署獲取
        console.log("⚠️  警告：質押代幣地址需要手動設定");
        
        const StakingVault = await ethers.getContractFactory("StakingVault");
        const scmhVault = await StakingVault.deploy(
            scmhStakingTokenAddress, // stakingToken
            shfAddress,              // rewardToken
            existingDeployment.contracts.BasicKYCGate, // kycGate
            config.scmh.staking.lockMinMonths,
            config.scmh.staking.lockMaxMonths,
            deployer.address
        );
        await scmhVault.waitForDeployment();
        const scmhVaultAddress = await scmhVault.getAddress();
        console.log("✅ SCMH Vault:", scmhVaultAddress);
        deployment.stakingContracts.scmhStakingVault = scmhVaultAddress;

        // ========================================
        // 4. 部署 StakingVault (LAND Pool)
        // ========================================
        console.log("\n4️⃣ 部署 StakingVault (LAND)...");
        
        const landStakingTokenAddress = "0x..."; // TODO: 從實際部署獲取
        console.log("⚠️  警告：質押代幣地址需要手動設定");
        
        const landVault = await StakingVault.deploy(
            landStakingTokenAddress, // stakingToken
            slfAddress,             // rewardToken
            existingDeployment.contracts.BasicKYCGate, // kycGate
            config.land.staking.lockMinMonths,
            config.land.staking.lockMaxMonths,
            deployer.address
        );
        await landVault.waitForDeployment();
        const landVaultAddress = await landVault.getAddress();
        console.log("✅ LAND Vault:", landVaultAddress);
        deployment.stakingContracts.landStakingVault = landVaultAddress;

        // ========================================
        // 5. 部署 StakingSplitterAdapter
        // ========================================
        console.log("\n5️⃣ 部署 StakingSplitterAdapter...");
        const Adapter = await ethers.getContractFactory("StakingSplitterAdapter");
        const adapter = await Adapter.deploy(
            existingDeployment.contracts.RevenueSplitter,
            deployer.address
        );
        await adapter.waitForDeployment();
        const adapterAddress = await adapter.getAddress();
        console.log("✅ Adapter:", adapterAddress);
        deployment.stakingContracts.stakingAdapter = adapterAddress;

        // ========================================
        // 6. 保存部署記錄
        // ========================================
        const filename = `staking-${network.name}-${Date.now()}.json`;
        const filepath = path.join(deploymentsPath, filename);
        fs.writeFileSync(filepath, JSON.stringify(deployment, null, 2));
        console.log("\n💾 部署記錄已保存:", filename);

        // ========================================
        // 7. 顯示摘要
        // ========================================
        console.log("\n" + "=".repeat(70));
        console.log("🎉 質押系統部署完成！");
        console.log("=".repeat(70));
        
        console.log("\n📋 合約地址摘要：");
        console.log("   sHFToken:           ", shfAddress);
        console.log("   sLFToken:           ", slfAddress);
        console.log("   SCMH Vault:         ", scmhVaultAddress);
        console.log("   LAND Vault:         ", landVaultAddress);
        console.log("   Adapter:            ", adapterAddress);

        console.log("\n⚙️  配置參數：");
        console.log("   SCMH 鎖期:", config.scmh.staking.lockMinMonths, "-", config.scmh.staking.lockMaxMonths, "月");
        console.log("   LAND 鎖期:", config.land.staking.lockMinMonths, "-", config.land.staking.lockMaxMonths, "月");

        console.log("\n💡 下一步：");
        console.log("   1. 執行 17_wire_pools_and_params.ts 設定權限");
        console.log("   2. 授予 StakingVault 的 MINTER_ROLE");
        console.log("   3. 設定豁免地址");
        console.log("   4. 測試質押流程");
        console.log();

    } catch (error: any) {
        console.error("\n❌ 部署失敗:", error.message);
        throw error;
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });

