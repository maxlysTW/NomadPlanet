import { ethers } from "hardhat";
import fs from "fs";
import path from "path";

async function main() {
    console.log("🚀 重新部署質押池（支援 forceUnlock 功能）...\n");
    
    const [deployer] = await ethers.getSigners();
    console.log("部署者:", deployer.address);
    console.log("餘額:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH\n");
    
    // 從現有部署記錄讀取地址
    const deploymentFile = "deployments/complete-platform-arbitrumSepolia-1761309686423.json";
    const deployment = JSON.parse(fs.readFileSync(deploymentFile, "utf-8"));
    
    const treasuryAddress = deployment.contracts.Treasury;
    const kycGateAddress = deployment.contracts.BasicKYCGate;
    
    // 讀取最新的質押系統部署記錄
    const stakingFiles = fs.readdirSync("deployments").filter(f => f.includes("staking-system"));
    const latestStakingDeployment = stakingFiles[stakingFiles.length - 1];
    const stakingDeployment = JSON.parse(fs.readFileSync(path.join("deployments", latestStakingDeployment), "utf-8"));
    
    console.log("📍 現有合約地址:");
    console.log("- Treasury:", treasuryAddress);
    console.log("- KYC Gate:", kycGateAddress);
    console.log("- sHFToken:", stakingDeployment.contracts.sHFToken);
    console.log("- sLFToken:", stakingDeployment.contracts.sLFToken, "\n");
    
    // 階段 1: 使用現有的獎勵代幣，部署新的質押池
    console.log("📦 階段 1: 部署新版質押池...");
    
    // 使用找到的碎片代幣地址
    const houseFracAddress = "0x257F475b0f0147b9610E5A1Ea40F5f1d633D81d8"; // HOUSE #13
    const landFracAddress = "0x38fCf5d8A43f851b8796382AF52Ab0523B172b5F"; // LAND #12
    
    console.log("📍 使用碎片代幣地址:");
    console.log("   HouseFrac:", houseFracAddress);
    console.log("   LandFrac:", landFracAddress, "\n");
    
    console.log("部署新版 HouseStakingVault (3-12 個月)...");
    const HouseVault = await ethers.getContractFactory("StakingVaultV2");
    const houseStakingVault = await HouseVault.deploy(
        houseFracAddress,
        stakingDeployment.contracts.sHFToken,
        kycGateAddress,
        3,   // 最短 3 個月
        12,  // 最長 12 個月
        deployer.address
    );
    await houseStakingVault.waitForDeployment();
    const houseVaultAddress = await houseStakingVault.getAddress();
    console.log("✅ 新版 HouseStakingVault 已部署:", houseVaultAddress);
    
    console.log("部署新版 LandStakingVault (6-24 個月)...");
    const landStakingVault = await HouseVault.deploy(
        landFracAddress,
        stakingDeployment.contracts.sLFToken,
        kycGateAddress,
        6,   // 最短 6 個月
        24,  // 最長 24 個月
        deployer.address
    );
    await landStakingVault.waitForDeployment();
    const landVaultAddress = await landStakingVault.getAddress();
    console.log("✅ 新版 LandStakingVault 已部署:", landVaultAddress);
    
    // 設定鎖定期 APY 映射
    console.log("\n設定 HOUSE 鎖定期 APY 映射...");
    const houseApy = [500, 700, 1000]; // 3月=5%, 6月=7%, 12月=10%
    const houseMonths = [3, 6, 12];
    const setHouseApy = await houseStakingVault.setLockAPYMapping(houseMonths, houseApy);
    await setHouseApy.wait();
    console.log("✅ HOUSE APY 映射已設定");
    
    console.log("設定 LAND 鎖定期 APY 映射...");
    const landApy = [300, 500, 700, 900]; // 6月=3%, 12月=5%, 18月=7%, 24月=9%
    const landMonths = [6, 12, 18, 24];
    const setLandApy = await landStakingVault.setLockAPYMapping(landMonths, landApy);
    await setLandApy.wait();
    console.log("✅ LAND APY 映射已設定");
    
    // 設定初始入住率
    console.log("設定入住率 (80%)...");
    const setOccupancy = await houseStakingVault.setOccupancyRate(8000);
    await setOccupancy.wait();
    console.log("✅ 入住率已設定");
    
    console.log("\n");
    
    // 階段 2: 部署新版收益管理器（使用新的質押池地址）
    console.log("📦 階段 2: 部署新版收益管理器...");
    
    const RentalManager = await ethers.getContractFactory("RentalRevenueManager");
    const rentalManager = await RentalManager.deploy(
        treasuryAddress,
        houseVaultAddress,
        landVaultAddress,
        deployer.address
    );
    await rentalManager.waitForDeployment();
    const rentalManagerAddress = await rentalManager.getAddress();
    console.log("✅ 新版 RentalRevenueManager 已部署:", rentalManagerAddress);
    
    console.log("\n");
    
    // 階段 3: 授予質押池 MINTER_ROLE
    console.log("📦 階段 3: 授予質押池 MINTER_ROLE...");
    
    const sHF = await ethers.getContractAt("sHFToken", stakingDeployment.contracts.sHFToken);
    const grantMinter1 = await sHF.grantRole(await sHF.MINTER_ROLE(), houseVaultAddress);
    await grantMinter1.wait();
    console.log("✅ HouseStakingVault 已獲得 sHFToken MINTER_ROLE");
    
    const sLF = await ethers.getContractAt("sLFToken", stakingDeployment.contracts.sLFToken);
    const grantMinter2 = await sLF.grantRole(await sLF.MINTER_ROLE(), landVaultAddress);
    await grantMinter2.wait();
    console.log("✅ LandStakingVault 已獲得 sLFToken MINTER_ROLE");
    
    console.log("\n");
    
    // 保存部署信息
    const deploymentInfo = {
        network: "arbitrumSepolia",
        chainId: "421614",
        deployer: deployer.address,
        timestamp: new Date().toISOString(),
        contracts: {
            sHFToken: stakingDeployment.contracts.sHFToken,
            sLFToken: stakingDeployment.contracts.sLFToken,
            HouseStakingVault: houseVaultAddress,
            LandStakingVault: landVaultAddress,
            RentalRevenueManager: rentalManagerAddress
        },
        features: {
            forceUnlock: true,
            dynamicAPY: true,
            occupancyRate: true,
            daoBonus: true
        },
        configuration: {
            houseLockPeriod: { min: 3, max: 12 },
            landLockPeriod: { min: 6, max: 24 },
            houseAPY: { "3": 500, "6": 700, "12": 1000 },
            landAPY: { "6": 300, "12": 500, "18": 700, "24": 900 },
            occupancyRate: 8000, // 80%
            daoBonus: 200, // 2%
            allocations: { house: 800, land: 150, platform: 50 }
        }
    };
    
    const filename = `staking-system-v2-arbitrumSepolia-${Date.now()}.json`;
    const filepath = path.join("deployments", filename);
    fs.writeFileSync(filepath, JSON.stringify(deploymentInfo, null, 2));
    
    console.log("📝 部署信息已保存至:", filepath);
    console.log("\n✅ 部署完成！\n");
    console.log("📋 新合約地址:");
    console.log("   HouseStakingVault:", houseVaultAddress);
    console.log("   LandStakingVault:", landVaultAddress);
    console.log("   RentalRevenueManager:", rentalManagerAddress);
    console.log("\n下一步: 更新 frontend/config.js 中的合約地址");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });


