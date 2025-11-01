import { ethers } from "hardhat";

async function main() {
    console.log("🧪 開始測試質押池系統...\n");
    
    const [deployer] = await ethers.getSigners();
    console.log("測試者:", deployer.address);
    console.log("餘額:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH\n");
    
    // 讀取最新的部署記錄
    const fs = require('fs');
    const path = require('path');
    
    const deploymentFiles = fs.readdirSync("deployments")
        .filter((f: string) => f.startsWith("staking-system-arbitrumSepolia-"))
        .sort()
        .reverse();
    
    if (deploymentFiles.length === 0) {
        console.error("❌ 未找到部署記錄。請先運行 44_deploy_staking_system.ts");
        process.exit(1);
    }
    
    const deployment = JSON.parse(
        fs.readFileSync(path.join("deployments", deploymentFiles[0]), "utf-8")
    );
    
    console.log("📍 使用部署記錄:", deploymentFiles[0], "\n");
    
    const addresses = deployment.contracts;
    
    // 獲取合約實例
    const houseVault = await ethers.getContractAt("StakingVaultV2", addresses.HouseStakingVault);
    const landVault = await ethers.getContractAt("StakingVaultV2", addresses.LandStakingVault);
    const rentalManager = await ethers.getContractAt("RentalRevenueManager", addresses.RentalRevenueManager);
    
    console.log("✅ 合約實例已載入\n");
    
    // 測試 1: 檢查基本信息
    console.log("📋 測試 1: 檢查基本信息");
    console.log("-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-");
    
    const houseTotalStaked = await houseVault.totalStaked();
    const landTotalStaked = await landVault.totalStaked();
    const houseOccupancyRate = await houseVault.currentOccupancyRate();
    
    console.log("HOUSE 池 - 總質押量:", ethers.formatEther(houseTotalStaked));
    console.log("HOUSE 池 - 入住率:", ethers.formatEther(houseOccupancyRate), "%");
    console.log("LAND 池 - 總質押量:", ethers.formatEther(landTotalStaked));
    
    // 測試 2: 檢查 APY 配置
    console.log("\n📋 測試 2: 檢查 APY 配置");
    console.log("-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-");
    
    const houseMonths = [3, 6, 12];
    for (const month of houseMonths) {
        const apy = await houseVault.lockMonthToBaseAPY(month);
        console.log(`HOUSE ${month} 個月 - 基礎 APY: ${ethers.formatUnits(apy, 2)}%`);
    }
    
    const landMonths = [6, 12, 18, 24];
    for (const month of landMonths) {
        const apy = await landVault.lockMonthToBaseAPY(month);
        console.log(`LAND ${month} 個月 - 基礎 APY: ${ethers.formatUnits(apy, 2)}%`);
    }
    
    // 測試 3: 檢查收益分配
    console.log("\n📋 測試 3: 檢查收益分配統計");
    console.log("-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-");
    
    const totalRevenue = await rentalManager.totalRevenueRecorded();
    const houseAllocation = await rentalManager.totalHouseAllocation();
    const landAllocation = await rentalManager.totalLandAllocation();
    const platformAllocation = await rentalManager.totalPlatformAllocation();
    
    console.log("總記錄收益:", ethers.formatEther(totalRevenue), "ETH");
    console.log("HOUSE 分配:", ethers.formatEther(houseAllocation), "ETH");
    console.log("LAND 分配:", ethers.formatEther(landAllocation), "ETH");
    console.log("平台保留:", ethers.formatEther(platformAllocation), "ETH");
    
    // 測試 4: 檢查 DAO 獎勵配置
    console.log("\n📋 測試 4: 檢查 DAO 獎勵");
    console.log("-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-");
    
    const isParticipant = await houseVault.isDaoParticipant(deployer.address);
    console.log("測試地址是否為 DAO 參與者:", isParticipant ? "✅ 是" : "❌ 否");
    
    // 測試 5: 計算動態 APY（假設用戶地址）
    console.log("\n📋 測試 5: 計算動態 APY");
    console.log("-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-");
    
    // 注意：此測試需要用戶有質押記錄
    const testAPY = await houseVault.calculateDynamicAPY(deployer.address);
    console.log("測試地址的動態 APY:", ethers.formatUnits(testAPY, 2), "%");
    
    // 測試 6: 檢查收益指數
    console.log("\n📋 測試 6: 檢查收益指數");
    console.log("-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-");
    
    const houseRewardIndex = await houseVault.accRewardPerShare();
    const landRewardIndex = await landVault.accRewardPerShare();
    
    console.log("HOUSE 池收益指數:", ethers.formatEther(houseRewardIndex));
    console.log("LAND 池收益指數:", ethers.formatEther(landRewardIndex));
    
    console.log("\n✅ 所有測試完成！\n");
    console.log("合約地址摘要:");
    console.log("- HouseStakingVault:", addresses.HouseStakingVault);
    console.log("- LandStakingVault:", addresses.LandStakingVault);
    console.log("- RentalRevenueManager:", addresses.RentalRevenueManager);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });


