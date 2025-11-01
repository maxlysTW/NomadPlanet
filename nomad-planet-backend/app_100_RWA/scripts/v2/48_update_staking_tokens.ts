import { ethers } from "hardhat";

async function main() {
    console.log("🔄 更新質押池的質押代幣地址...\n");
    
    const [deployer] = await ethers.getSigners();
    
    // 讀取最新的部署記錄
    const fs = require('fs');
    const path = require('path');
    
    const deploymentFiles = fs.readdirSync("deployments")
        .filter((f: string) => f.startsWith("staking-system-arbitrumSepolia-"))
        .sort()
        .reverse();
    
    if (deploymentFiles.length === 0) {
        console.error("❌ 未找到質押池部署記錄");
        process.exit(1);
    }
    
    const deployment = JSON.parse(
        fs.readFileSync(path.join("deployments", deploymentFiles[0]), "utf-8")
    );
    
    console.log("📍 使用部署記錄:", deploymentFiles[0], "\n");
    
    const addresses = deployment.contracts;
    
    // 使用找到的碎片代幣地址
    const houseFracAddress = "0x257F475b0f0147b9610E5A1Ea40F5f1d633D81d8"; // HOUSE #13
    const landFracAddress = "0x900Ae79eC1DF77c18da07427B8dfe3c966E8Bf85"; // LAND #1
    
    console.log("📍 目標地址:");
    console.log("   HouseFrac:", houseFracAddress);
    console.log("   LandFrac:", landFracAddress, "\n");
    
    // 獲取合約實例
    const houseVault = await ethers.getContractAt("StakingVaultV2", addresses.HouseStakingVault);
    const landVault = await ethers.getContractAt("StakingVaultV2", addresses.LandStakingVault);
    
    console.log("⚠️  注意：StakingVaultV2 的 stakingToken 是 immutable，無法更新");
    console.log("   但我們可以檢查當前的配置:\n");
    
    const houseStakingToken = await houseVault.stakingToken();
    const landStakingToken = await landVault.stakingToken();
    
    console.log("當前配置:");
    console.log("   HouseStakingVault.stakingToken:", houseStakingToken);
    console.log("   LandStakingVault.stakingToken:", landStakingToken);
    
    if (houseStakingToken === houseFracAddress && landStakingToken === landFracAddress) {
        console.log("\n✅ 質押代幣地址已正確配置");
    } else {
        console.log("\n❌ 質押代幣地址需要重新部署");
        console.log("\n💡 建議: 重新運行 44_deploy_staking_system.ts，使用正確的質押代幣地址");
        console.log("\n📝 部署腳本需要修改以下行:");
        console.log(`   const houseStakingToken = "${houseFracAddress}";`);
        console.log(`   const landStakingToken = "${landFracAddress}";`);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });


