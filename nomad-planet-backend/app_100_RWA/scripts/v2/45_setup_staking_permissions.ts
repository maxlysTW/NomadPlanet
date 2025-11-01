import { ethers } from "hardhat";
import fs from "fs";
import path from "path";

async function main() {
    console.log("🔐 開始設定質押池權限...\n");
    
    const [deployer] = await ethers.getSigners();
    console.log("部署者:", deployer.address, "\n");
    
    // 從最新部署記錄讀取地址
    const deploymentFiles = fs.readdirSync("deployments")
        .filter(f => f.startsWith("staking-system-arbitrumSepolia-"))
        .sort()
        .reverse();
    
    if (deploymentFiles.length === 0) {
        console.error("❌ 未找到質押池部署記錄");
        process.exit(1);
    }
    
    const latestDeployment = JSON.parse(
        fs.readFileSync(path.join("deployments", deploymentFiles[0]), "utf-8")
    );
    
    console.log("📍 使用部署記錄:", deploymentFiles[0], "\n");
    
    const addresses = latestDeployment.contracts;
    
    // 獲取合約實例
    const sHFToken = await ethers.getContractAt("sHFToken", addresses.sHFToken);
    const sLFToken = await ethers.getContractAt("sLFToken", addresses.sLFToken);
    const houseVault = await ethers.getContractAt("StakingVaultV2", addresses.HouseStakingVault);
    const landVault = await ethers.getContractAt("StakingVaultV2", addresses.LandStakingVault);
    const rentalManager = await ethers.getContractAt("RentalRevenueManager", addresses.RentalRevenueManager);
    
    // 階段 4: 授予權限
    console.log("📋 階段 4: 授予權限...\n");
    
    // 授予 deployer 對 RentalRevenueManager 的 REWARDER_ROLE
    console.log("0. 授予部署者 REWARDER_ROLE...");
    const REWARDER_ROLE = ethers.keccak256(ethers.toUtf8Bytes("REWARDER_ROLE"));
    const hasRewarderRole = await rentalManager.hasRole(REWARDER_ROLE, deployer.address);
    if (!hasRewarderRole) {
        const grant0 = await rentalManager.grantRole(REWARDER_ROLE, deployer.address);
        await grant0.wait();
        console.log("✅ 已授予 REWARDER_ROLE");
    } else {
        console.log("✅ 已有 REWARDER_ROLE");
    }
    console.log("");
    
    // 1. sHFToken 授予 HouseStakingVault MINTER_ROLE
    console.log("1. 授予 HouseStakingVault sHF 的 MINTER_ROLE...");
    const MINTER_ROLE = ethers.keccak256(ethers.toUtf8Bytes("MINTER_ROLE"));
    const hasMinterRole1 = await sHFToken.hasRole(MINTER_ROLE, addresses.HouseStakingVault);
    if (!hasMinterRole1) {
        const grant1 = await sHFToken.grantRole(MINTER_ROLE, addresses.HouseStakingVault);
        await grant1.wait();
        console.log("✅ 已授予");
    } else {
        console.log("✅ 已有權限");
    }
    
    // 2. sLFToken 授予 LandStakingVault MINTER_ROLE
    console.log("2. 授予 LandStakingVault sLF 的 MINTER_ROLE...");
    const hasMinterRole2 = await sLFToken.hasRole(MINTER_ROLE, addresses.LandStakingVault);
    if (!hasMinterRole2) {
        const grant2 = await sLFToken.grantRole(MINTER_ROLE, addresses.LandStakingVault);
        await grant2.wait();
        console.log("✅ 已授予");
    } else {
        console.log("✅ 已有權限");
    }
    
    // 3. StakingVaults 授予 RentalRevenueManager DEPOSITOR_ROLE
    console.log("3. 授予 RentalRevenueManager DEPOSITOR_ROLE...");
    const DEPOSITOR_ROLE = ethers.keccak256(ethers.toUtf8Bytes("DEPOSITOR_ROLE"));
    
    const hasDepositorRole1 = await houseVault.hasRole(DEPOSITOR_ROLE, addresses.RentalRevenueManager);
    if (!hasDepositorRole1) {
        const grant3 = await houseVault.grantRole(DEPOSITOR_ROLE, addresses.RentalRevenueManager);
        await grant3.wait();
        console.log("✅ HouseStakingVault 已授予");
    } else {
        console.log("✅ HouseStakingVault 已有權限");
    }
    
    const hasDepositorRole2 = await landVault.hasRole(DEPOSITOR_ROLE, addresses.RentalRevenueManager);
    if (!hasDepositorRole2) {
        const grant4 = await landVault.grantRole(DEPOSITOR_ROLE, addresses.RentalRevenueManager);
        await grant4.wait();
        console.log("✅ LandStakingVault 已授予");
    } else {
        console.log("✅ LandStakingVault 已有權限");
    }
    
    console.log("\n");
    
    // 驗證權限
    console.log("🔍 驗證權限設定...\n");
    
    const check1 = await sHFToken.hasRole(MINTER_ROLE, addresses.HouseStakingVault);
    const check2 = await sLFToken.hasRole(MINTER_ROLE, addresses.LandStakingVault);
    const check3 = await houseVault.hasRole(DEPOSITOR_ROLE, addresses.RentalRevenueManager);
    const check4 = await landVault.hasRole(DEPOSITOR_ROLE, addresses.RentalRevenueManager);
    
    console.log("權限驗證結果:");
    console.log("- HouseStakingVault 擁有 sHF MINTER_ROLE:", check1 ? "✅" : "❌");
    console.log("- LandStakingVault 擁有 sLF MINTER_ROLE:", check2 ? "✅" : "❌");
    console.log("- HouseStakingVault 授予 RentalManager DEPOSITOR_ROLE:", check3 ? "✅" : "❌");
    console.log("- LandStakingVault 授予 RentalManager DEPOSITOR_ROLE:", check4 ? "✅" : "❌");
    
    if (check1 && check2 && check3 && check4) {
        console.log("\n✅ 所有權限已正確設定！\n");
        console.log("下一步: 編譯並測試合約");
    } else {
        console.log("\n❌ 權限設定失敗，請檢查");
        process.exit(1);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });

