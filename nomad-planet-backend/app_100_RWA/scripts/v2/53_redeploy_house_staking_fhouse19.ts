import { ethers } from "hardhat";
import fs from "fs";
import path from "path";

async function main() {
    console.log("🚀 重新部署 HOUSE 質押池（使用 fhouse19）...\n");
    
    const [deployer] = await ethers.getSigners();
    console.log("部署者:", deployer.address);
    console.log("餘額:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH\n");
    
    // 從部署記錄讀取地址
    const deploymentFile = "deployments/complete-platform-arbitrumSepolia-1761309686423.json";
    const deployment = JSON.parse(fs.readFileSync(deploymentFile, "utf-8"));
    
    const treasuryAddress = deployment.contracts.Treasury;
    const kycGateAddress = deployment.contracts.BasicKYCGate;
    
    console.log("📍 現有合約:");
    console.log("- Treasury:", treasuryAddress);
    console.log("- KYC Gate:", kycGateAddress, "\n");
    
    // 讀取質押系統部署記錄
    const stakingDeploymentFile = "deployments/staking-system-v2.1-arbitrumSepolia-1761589437512.json";
    const stakingDeployment = JSON.parse(fs.readFileSync(stakingDeploymentFile, "utf-8"));
    
    const sHFAddress = stakingDeployment.contracts.sHFToken;
    
    console.log("📍 現有質押合約:");
    console.log("- sHFToken:", sHFAddress);
    console.log("- 舊 HouseStakingVault:", stakingDeployment.contracts.HouseStakingVault, "\n");
    
    // HOUSE 019 碎片代幣地址（從查找腳本獲取）
    const house19FracAddress = "0xd24D5E724B689Ecb7Fc4E5322Cd4afE162C1Fc3E";
    
    console.log("📍 使用 HOUSE 019 碎片代幣:", house19FracAddress, "\n");
    
    // 階段 1: 部署新的 HouseStakingVault
    console.log("📦 部署新的 HouseStakingVault（使用 fhouse19）...");
    const HouseVault = await ethers.getContractFactory("StakingVaultV2");
    const houseStakingVault = await HouseVault.deploy(
        house19FracAddress, // HOUSE 019 碎片代幣
        sHFAddress,         // sHF 獎勵代幣（使用現有的）
        kycGateAddress,
        6,   // 最短 6 個月
        24,  // 最長 24 個月
        deployer.address
    );
    await houseStakingVault.waitForDeployment();
    const houseVaultAddress = await houseStakingVault.getAddress();
    console.log("✅ 新 HouseStakingVault 已部署:", houseVaultAddress);
    
    // 設定鎖定期 APY 映射
    console.log("\n設定 HOUSE APY 映射...");
    const houseApy = [300, 500, 700, 900]; // 6月=3%, 12月=5%, 18月=7%, 24月=9%
    const houseMonths = [6, 12, 18, 24];
    const setHouseApy = await houseStakingVault.setLockAPYMapping(houseMonths, houseApy);
    await setHouseApy.wait();
    console.log("✅ HOUSE APY 映射已設定");
    
    // 授予 MINTER_ROLE 給新質押池
    console.log("\n授予 MINTER_ROLE 給新質押池...");
    const sHF = await ethers.getContractAt("sHFToken", sHFAddress);
    const MINTER_ROLE = await sHF.MINTER_ROLE();
    const grantRole = await sHF.grantRole(MINTER_ROLE, houseVaultAddress);
    await grantRole.wait();
    console.log("✅ MINTER_ROLE 已授予:", houseVaultAddress);
    
    // 保存部署信息
    const deploymentInfo = {
        network: "arbitrumSepolia",
        chainId: "421614",
        deployer: deployer.address,
        timestamp: new Date().toISOString(),
        contracts: {
            sHFToken: sHFAddress,
            HouseStakingVault: houseVaultAddress,
            LandStakingVault: stakingDeployment.contracts.LandStakingVault, // 保留舊的
            RentalRevenueManager: stakingDeployment.contracts.RentalRevenueManager
        },
        stakingToken: {
            tokenId: 19,
            tokenType: "HOUSE",
            fractionToken: house19FracAddress
        },
        note: "使用 HOUSE 019 (fhouse19) 重新部署的質押池"
    };
    
    const filename = `staking-house19-arbitrumSepolia-${Date.now()}.json`;
    const filepath = path.join("deployments", filename);
    fs.writeFileSync(filepath, JSON.stringify(deploymentInfo, null, 2));
    
    console.log("\n📝 部署信息已保存至:", filepath);
    console.log("\n✅ 部署完成！");
    console.log("\n⚠️  重要：請更新 frontend/config-multichain.js");
    console.log(`   將 HouseStakingVault 地址更新為: ${houseVaultAddress}`);
    console.log(`   碎片代幣地址: ${house19FracAddress}`);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });

