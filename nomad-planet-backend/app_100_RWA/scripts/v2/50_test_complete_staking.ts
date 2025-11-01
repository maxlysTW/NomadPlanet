import { ethers } from "hardhat";

async function main() {
    console.log("🧪 測試完整質押流程（從授權到質押）...\n");
    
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
    
    // 質押代幣地址
    const houseFracToken = "0x257F475b0f0147b9610E5A1Ea40F5f1d633D81d8"; // fHOUSE13
    const landFracToken = "0x38fCf5d8A43f851b8796382AF52Ab0523B172b5F"; // fLAND12
    
    const ERC20ABI = [
        "function balanceOf(address) view returns (uint256)",
        "function approve(address spender, uint256 amount) returns (bool)",
        "function allowance(address owner, address spender) view returns (uint256)",
        "function symbol() view returns (string)"
    ];
    
    console.log("=".repeat(50));
    console.log("測試 HOUSE 質押流程");
    console.log("=".repeat(50));
    
    // 1. 檢查 HOUSE 代幣餘額
    const houseToken = await ethers.getContractAt(ERC20ABI, houseFracToken);
    const houseBalance = await houseToken.balanceOf(deployer.address);
    const houseSymbol = await houseToken.symbol();
    
    console.log(`\n📊 ${houseSymbol} 餘額:`, ethers.formatEther(houseBalance));
    
    if (houseBalance > 0n) {
        console.log("✅ 用戶持有 HOUSE 代幣，可以進行質押測試");
        
        // 2. 檢查授權
        const vaultAddress = await houseVault.getAddress();
        const allowance = await houseToken.allowance(deployer.address, vaultAddress);
        console.log("當前授權額度:", ethers.formatEther(allowance));
        
        if (allowance < houseBalance / 10n) { // 至少需要 1/10 的餘額授權
            console.log("\n📝 設置授權...");
            const approveTx = await houseToken.approve(vaultAddress, houseBalance);
            await approveTx.wait();
            console.log("✅ 授權已設置");
        }
        
        // 3. 執行質押（測試用少量）
        const testAmount = houseBalance / 10n; // 質押 1/10
        console.log(`\n🔒 執行質押 (${ethers.formatEther(testAmount)} ${houseSymbol})...`);
        
        try {
            const stakeTx = await houseVault.deposit(testAmount, 6); // 6 個月
            console.log("交易已發送，Hash:", stakeTx.hash);
            const receipt = await stakeTx.wait();
            console.log("✅ 質押成功！Gas 使用:", ethers.formatEther(receipt.gasUsed), "ETH");
            
            // 檢查質押狀態
            const userInfo = await houseVault.getUserInfo(deployer.address);
            console.log("\n📈 質押後狀態:");
            console.log("  質押量:", ethers.formatEther(userInfo.amount));
            console.log("  待領獎勵:", ethers.formatEther(userInfo.pending));
            console.log("  動態 APY:", ethers.formatUnits(userInfo.dynamicAPY, 2), "%");
            
        } catch (error) {
            console.log("❌ 質押失敗:", error.message);
        }
    } else {
        console.log("❌ 用戶未持有 HOUSE 代幣");
    }
    
    console.log("\n" + "=".repeat(50));
    console.log("測試 LAND 質押流程");
    console.log("=".repeat(50));
    
    // 1. 檢查 LAND 代幣餘額
    const landToken = await ethers.getContractAt(ERC20ABI, landFracToken);
    const landBalance = await landToken.balanceOf(deployer.address);
    const landSymbol = await landToken.symbol();
    
    console.log(`\n📊 ${landSymbol} 餘額:`, ethers.formatEther(landBalance));
    
    if (landBalance > 0n) {
        console.log("✅ 用戶持有 LAND 代幣，可以進行質押測試");
        
        // 2. 檢查授權
        const vaultAddress = await landVault.getAddress();
        const allowance = await landToken.allowance(deployer.address, vaultAddress);
        console.log("當前授權額度:", ethers.formatEther(allowance));
        
        if (allowance < landBalance / 10n) {
            console.log("\n📝 設置授權...");
            const approveTx = await landToken.approve(vaultAddress, landBalance);
            await approveTx.wait();
            console.log("✅ 授權已設置");
        }
        
        // 3. 執行質押（測試用少量）
        const testAmount = landBalance / 10n; // 質押 1/10
        console.log(`\n🔒 執行質押 (${ethers.formatEther(testAmount)} ${landSymbol})...`);
        
        try {
            const stakeTx = await landVault.deposit(testAmount, 6); // 6 個月
            console.log("交易已發送，Hash:", stakeTx.hash);
            const receipt = await stakeTx.wait();
            console.log("✅ 質押成功！Gas 使用:", ethers.formatEther(receipt.gasUsed), "ETH");
            
            // 檢查質押狀態
            const userInfo = await landVault.getUserInfo(deployer.address);
            console.log("\n📈 質押後狀態:");
            console.log("  質押量:", ethers.formatEther(userInfo.amount));
            console.log("  待領獎勵:", ethers.formatEther(userInfo.pending));
            console.log("  動態 APY:", ethers.formatUnits(userInfo.dynamicAPY, 2), "%");
            
        } catch (error) {
            console.log("❌ 質押失敗:", error.message);
        }
    } else {
        console.log("❌ 用戶未持有 LAND 代幣");
    }
    
    console.log("\n✅ 測試完成！");
    console.log("\n所有合約地址:");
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

