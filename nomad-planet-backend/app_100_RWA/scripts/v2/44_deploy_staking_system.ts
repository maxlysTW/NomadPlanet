import { ethers } from "hardhat";
import fs from "fs";
import path from "path";

async function main() {
    console.log("🚀 開始部署質押池與獎勵系統...\n");
    
    const [deployer] = await ethers.getSigners();
    console.log("部署者:", deployer.address);
    console.log("餘額:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH\n");
    
    // 從現有部署記錄讀取地址
    const deploymentFile = "deployments/complete-platform-arbitrumSepolia-1761309686423.json";
    const deployment = JSON.parse(fs.readFileSync(deploymentFile, "utf-8"));
    
    const treasuryAddress = deployment.contracts.Treasury;
    const kycGateAddress = deployment.contracts.BasicKYCGate;
    
    console.log("📍 現有合約地址:");
    console.log("- Treasury:", treasuryAddress);
    console.log("- KYC Gate:", kycGateAddress, "\n");
    
    // 階段 1: 部署獎勵代幣
    console.log("📦 階段 1: 部署獎勵代幣...");
    
    console.log("部署 sHFToken...");
    const sHF = await ethers.getContractFactory("sHFToken");
    const sHFToken = await sHF.deploy(kycGateAddress, deployer.address, treasuryAddress);
    await sHFToken.waitForDeployment();
    const sHFAddress = await sHFToken.getAddress();
    console.log("✅ sHFToken 已部署:", sHFAddress);
    
    // 設置 Treasury 為豁免地址
    const setExempt1 = await sHFToken.setExempt(treasuryAddress, true);
    await setExempt1.wait();
    console.log("✅ 已將 Treasury 設為豁免地址");
    
    console.log("部署 sLFToken...");
    const sLF = await ethers.getContractFactory("sLFToken");
    const sLFToken = await sLF.deploy(kycGateAddress, deployer.address, treasuryAddress);
    await sLFToken.waitForDeployment();
    const sLFAddress = await sLFToken.getAddress();
    console.log("✅ sLFToken 已部署:", sLFAddress);
    
    // 設置 Treasury 為豁免地址
    const setExempt2 = await sLFToken.setExempt(treasuryAddress, true);
    await setExempt2.wait();
    console.log("✅ 已將 Treasury 設為豁免地址");
    
    console.log("\n");
    
    // 階段 2: 部署質押池
    console.log("📦 階段 2: 部署質押池...");
    
    // 使用找到的碎片代幣地址
    const houseFracAddress = "0x257F475b0f0147b9610E5A1Ea40F5f1d633D81d8"; // HOUSE #13
    const landFracAddress = "0x38fCf5d8A43f851b8796382AF52Ab0523B172b5F"; // LAND #12 (fLAND12)
    
    console.log("📍 使用碎片代幣地址:");
    console.log("   HouseFrac:", houseFracAddress);
    console.log("   LandFrac:", landFracAddress, "\n");
    
    console.log("部署 HouseStakingVault (3-12 個月)...");
    const HouseVault = await ethers.getContractFactory("StakingVaultV2");
    const houseStakingVault = await HouseVault.deploy(
        houseFracAddress, // HOUSE 碎片代幣
        sHFAddress,      // sHF 獎勵代幣
        kycGateAddress,
        3,   // 最短 3 個月
        12,  // 最長 12 個月
        deployer.address
    );
    await houseStakingVault.waitForDeployment();
    const houseVaultAddress = await houseStakingVault.getAddress();
    console.log("✅ HouseStakingVault 已部署:", houseVaultAddress);
    
    console.log("部署 LandStakingVault (6-24 個月)...");
    const landStakingVault = await HouseVault.deploy(
        landFracAddress, // LAND 碎片代幣
        sLFAddress,      // sLF 獎勵代幣
        kycGateAddress,
        6,   // 最短 6 個月
        24,  // 最長 24 個月
        deployer.address
    );
    await landStakingVault.waitForDeployment();
    const landVaultAddress = await landStakingVault.getAddress();
    console.log("✅ LandStakingVault 已部署:", landVaultAddress);
    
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
    
    // 階段 3: 部署收益管理器
    console.log("📦 階段 3: 部署收益管理器...");
    
    const RentalManager = await ethers.getContractFactory("RentalRevenueManager");
    const rentalManager = await RentalManager.deploy(
        treasuryAddress,
        houseVaultAddress,
        landVaultAddress,
        deployer.address
    );
    await rentalManager.waitForDeployment();
    const rentalManagerAddress = await rentalManager.getAddress();
    console.log("✅ RentalRevenueManager 已部署:", rentalManagerAddress);
    
    console.log("\n");
    
    // 保存部署信息
    const deploymentInfo = {
        network: "arbitrumSepolia",
        chainId: "421614",
        deployer: deployer.address,
        timestamp: new Date().toISOString(),
        contracts: {
            sHFToken: sHFAddress,
            sLFToken: sLFAddress,
            HouseStakingVault: houseVaultAddress,
            LandStakingVault: landVaultAddress,
            RentalRevenueManager: rentalManagerAddress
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
    
    const filename = `staking-system-arbitrumSepolia-${Date.now()}.json`;
    const filepath = path.join("deployments", filename);
    fs.writeFileSync(filepath, JSON.stringify(deploymentInfo, null, 2));
    
    console.log("📝 部署信息已保存至:", filepath);
    console.log("\n✅ 部署完成！\n");
    console.log("下一步: 運行 45_setup_staking_permissions.ts 設定權限");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });

