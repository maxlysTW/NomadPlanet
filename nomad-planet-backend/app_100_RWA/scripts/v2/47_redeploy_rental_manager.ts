import { ethers } from "hardhat";
import fs from "fs";
import path from "path";

async function main() {
    console.log("🚀 重新部署 RentalRevenueManager...\n");
    
    const [deployer] = await ethers.getSigners();
    console.log("部署者:", deployer.address);
    console.log("餘額:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH\n");
    
    // 從現有部署記錄讀取地址
    const deploymentFile = "deployments/complete-platform-arbitrumSepolia-1761309686423.json";
    const deployment = JSON.parse(fs.readFileSync(deploymentFile, "utf-8"));
    
    const treasuryAddress = deployment.contracts.Treasury;
    const kycGateAddress = deployment.contracts.BasicKYCGate;
    
    // 讀取最新的質押系統部署記錄
    const stakingFiles = fs.readdirSync("deployments").filter(f => f.includes("staking-system-v2"));
    const latestStakingDeployment = stakingFiles[stakingFiles.length - 1];
    const stakingDeployment = JSON.parse(fs.readFileSync(path.join("deployments", latestStakingDeployment), "utf-8"));
    
    console.log("📍 現有合約地址:");
    console.log("- Treasury:", treasuryAddress);
    console.log("- KYC Gate:", kycGateAddress);
    console.log("- HouseStakingVault:", stakingDeployment.contracts.HouseStakingVault);
    console.log("- LandStakingVault:", stakingDeployment.contracts.LandStakingVault, "\n");
    
    // 部署新版 RentalRevenueManager
    console.log("📦 部署新版 RentalRevenueManager...");
    
    const RentalManager = await ethers.getContractFactory("RentalRevenueManager");
    const rentalManager = await RentalManager.deploy(
        treasuryAddress,
        stakingDeployment.contracts.HouseStakingVault,
        stakingDeployment.contracts.LandStakingVault,
        deployer.address
    );
    await rentalManager.waitForDeployment();
    const rentalManagerAddress = await rentalManager.getAddress();
    console.log("✅ 新版 RentalRevenueManager 已部署:", rentalManagerAddress);
    
    console.log("\n");
    
    // 授予 deployer REWARDER_ROLE
    console.log("📋 授予 REWARDER_ROLE...");
    const REWARDER_ROLE = ethers.keccak256(ethers.toUtf8Bytes("REWARDER_ROLE"));
    const grantRewarder = await rentalManager.grantRole(REWARDER_ROLE, deployer.address);
    await grantRewarder.wait();
    console.log("✅ 已授予 REWARDER_ROLE");
    
    console.log("\n");
    
    // 授予質押池的 DEPOSITOR_ROLE
    console.log("📋 授予質押池 DEPOSITOR_ROLE...");
    const DEPOSITOR_ROLE = ethers.keccak256(ethers.toUtf8Bytes("DEPOSITOR_ROLE"));
    
    const houseVault = await ethers.getContractAt("StakingVaultV2", stakingDeployment.contracts.HouseStakingVault);
    const grantDepositor1 = await houseVault.grantRole(DEPOSITOR_ROLE, rentalManagerAddress);
    await grantDepositor1.wait();
    console.log("✅ HouseStakingVault 已授予");
    
    const landVault = await ethers.getContractAt("StakingVaultV2", stakingDeployment.contracts.LandStakingVault);
    const grantDepositor2 = await landVault.grantRole(DEPOSITOR_ROLE, rentalManagerAddress);
    await grantDepositor2.wait();
    console.log("✅ LandStakingVault 已授予");
    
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
            HouseStakingVault: stakingDeployment.contracts.HouseStakingVault,
            LandStakingVault: stakingDeployment.contracts.LandStakingVault,
            RentalRevenueManager: rentalManagerAddress
        },
        features: {
            statisticsTracking: true
        }
    };
    
    const filename = `staking-system-v2.1-arbitrumSepolia-${Date.now()}.json`;
    const filepath = path.join("deployments", filename);
    fs.writeFileSync(filepath, JSON.stringify(deploymentInfo, null, 2));
    
    console.log("📝 部署信息已保存至:", filepath);
    console.log("\n✅ 部署完成！\n");
    console.log("📋 新合約地址:");
    console.log("   RentalRevenueManager:", rentalManagerAddress);
    console.log("\n下一步: 更新 frontend/config.js 中的合約地址");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });


