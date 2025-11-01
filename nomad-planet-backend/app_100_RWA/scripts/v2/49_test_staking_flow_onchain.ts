import { ethers } from "hardhat";

async function main() {
    console.log("🧪 測試鏈上質押流程...\n");
    
    const [deployer] = await ethers.getSigners();
    console.log("測試地址:", deployer.address);
    console.log("餘額:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH\n");
    
    // 讀取最新部署記錄
    const fs = require('fs');
    const path = require('path');
    
    const deploymentFiles = fs.readdirSync("deployments")
        .filter((f: string) => f.startsWith("staking-system-arbitrumSepolia-"))
        .sort()
        .reverse();
    
    const deployment = JSON.parse(
        fs.readFileSync(path.join("deployments", deploymentFiles[0]), "utf-8")
    );
    
    console.log("📍 使用部署記錄:", deploymentFiles[0], "\n");
    
    const addresses = deployment.contracts;
    
    // 獲取合約實例
    const houseVault = await ethers.getContractAt("StakingVaultV2", addresses.HouseStakingVault);
    const landVault = await ethers.getContractAt("StakingVaultV2", addresses.LandStakingVault);
    const sHF = await ethers.getContractAt("sHFToken", addresses.sHFToken);
    const sLF = await ethers.getContractAt("sLFToken", addresses.sLFToken);
    
    console.log("✅ 合約實例已載入\n");
    
    // 測試 1: 檢查質押代幣地址
    console.log("📋 測試 1: 檢查質押代幣地址");
    console.log("-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-");
    
    const houseStakingToken = await houseVault.stakingToken();
    const landStakingToken = await landVault.stakingToken();
    
    console.log("HouseStakingVault 質押代幣:", houseStakingToken);
    console.log("LandStakingVault 質押代幣:", landStakingToken);
    
    // 驗證代幣地址是否正確
    const expectedHouseToken = "0x257F475b0f0147b9610E5A1Ea40F5f1d633D81d8"; // fHOUSE13
    const expectedLandToken = "0x38fCf5d8A43f851b8796382AF52Ab0523B172b5F"; // fLAND12
    
    console.log("\n預期地址:");
    console.log("  HOUSE:", expectedHouseToken);
    console.log("  LAND:", expectedLandToken);
    
    const houseTokenMatch = houseStakingToken.toLowerCase() === expectedHouseToken.toLowerCase();
    const landTokenMatch = landStakingToken.toLowerCase() === expectedLandToken.toLowerCase();
    
    console.log("\n驗證結果:");
    console.log("  HOUSE 代幣匹配:", houseTokenMatch ? "✅" : "❌");
    console.log("  LAND 代幣匹配:", landTokenMatch ? "✅" : "❌");
    
    // 測試 2: 檢查用戶持有的代幣
    console.log("\n📋 測試 2: 檢查用戶持有的代幣餘額");
    console.log("-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-");
    
    const ERC20ABI = [
        "function balanceOf(address) view returns (uint256)",
        "function symbol() view returns (string)",
        "function name() view returns (string)"
    ];
    
    // 檢查 HOUSE 代幣
    try {
        const houseToken = await ethers.getContractAt(ERC20ABI, houseStakingToken);
        const houseBalance = await houseToken.balanceOf(deployer.address);
        const houseSymbol = await houseToken.symbol();
        const houseName = await houseToken.name();
        
        console.log(`HOUSE 代幣 (${houseName}):`);
        console.log("  符號:", houseSymbol);
        console.log("  用戶餘額:", ethers.formatEther(houseBalance));
    } catch (error) {
        console.log("HOUSE 代幣: 無法讀取");
    }
    
    // 檢查 LAND 代幣
    try {
        const landToken = await ethers.getContractAt(ERC20ABI, landStakingToken);
        const landBalance = await landToken.balanceOf(deployer.address);
        const landSymbol = await landToken.symbol();
        const landName = await landToken.name();
        
        console.log(`\nLAND 代幣 (${landName}):`);
        console.log("  符號:", landSymbol);
        console.log("  用戶餘額:", ethers.formatEther(landBalance));
    } catch (error) {
        console.log("LAND 代幣: 無法讀取");
    }
    
    // 測試 3: 檢查質押池狀態
    console.log("\n📋 測試 3: 檢查質押池狀態");
    console.log("-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-");
    
    const houseTotalStaked = await houseVault.totalStaked();
    const landTotalStaked = await landVault.totalStaked();
    const houseOccupancy = await houseVault.currentOccupancyRate();
    
    console.log("HOUSE 池:");
    console.log("  總質押量:", ethers.formatEther(houseTotalStaked));
    console.log("  入住率:", ethers.formatUnits(houseOccupancy, 2), "%");
    
    console.log("\nLAND 池:");
    console.log("  總質押量:", ethers.formatEther(landTotalStaked));
    
    // 測試 4: 檢查用戶質押狀態
    console.log("\n📋 測試 4: 檢查用戶質押狀態");
    console.log("-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-");
    
    try {
        const houseUserInfo = await houseVault.getUserInfo(deployer.address);
        console.log("HOUSE 池用戶狀態:");
        console.log("  質押量:", ethers.formatEther(houseUserInfo.amount));
        console.log("  鎖定至:", new Date(Number(houseUserInfo.lockedUntil) * 1000).toLocaleString());
        console.log("  待領獎勵:", ethers.formatEther(houseUserInfo.pending));
        console.log("  動態 APY:", ethers.formatUnits(houseUserInfo.dynamicAPY, 2), "%");
    } catch (error) {
        console.log("HOUSE 池: 用戶尚未質押");
    }
    
    try {
        const landUserInfo = await landVault.getUserInfo(deployer.address);
        console.log("\nLAND 池用戶狀態:");
        console.log("  質押量:", ethers.formatEther(landUserInfo.amount));
        console.log("  鎖定至:", new Date(Number(landUserInfo.lockedUntil) * 1000).toLocaleString());
        console.log("  待領獎勵:", ethers.formatEther(landUserInfo.pending));
        console.log("  動態 APY:", ethers.formatUnits(landUserInfo.dynamicAPY, 2), "%");
    } catch (error) {
        console.log("LAND 池: 用戶尚未質押");
    }
    
    // 測試 5: 檢查 APY 配置
    console.log("\n📋 測試 5: 檢查 APY 配置");
    console.log("-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-");
    
    const houseMonths = [3, 6, 12];
    for (const month of houseMonths) {
        const apy = await houseVault.lockMonthToBaseAPY(month);
        console.log(`HOUSE ${month} 個月: ${ethers.formatUnits(apy, 2)}%`);
    }
    
    const landMonths = [6, 12, 18, 24];
    for (const month of landMonths) {
        const apy = await landVault.lockMonthToBaseAPY(month);
        console.log(`LAND ${month} 個月: ${ethers.formatUnits(apy, 2)}%`);
    }
    
    console.log("\n✅ 所有測試完成！\n");
    console.log("合約地址摘要:");
    console.log("- sHFToken:", addresses.sHFToken);
    console.log("- sLFToken:", addresses.sLFToken);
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


