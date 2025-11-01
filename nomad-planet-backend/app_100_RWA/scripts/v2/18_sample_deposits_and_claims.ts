import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

/**
 * 測試質押流程
 * 模擬使用者質押、管理員注入收益、使用者領取、提取
 */
async function main() {
    console.log("\n" + "=".repeat(70));
    console.log("🧪 測試質押流程");
    console.log("=".repeat(70) + "\n");

    const [deployer, user1] = await ethers.getSigners();

    // 讀取部署記錄
    const deploymentsPath = path.join(__dirname, "../../deployments");
    const stakingFiles = fs.readdirSync(deploymentsPath)
        .filter(f => f.includes("staking-"))
        .sort()
        .reverse();
    
    if (stakingFiles.length === 0) {
        throw new Error("請先執行部署腳本");
    }

    const stakingDeployment = JSON.parse(
        fs.readFileSync(path.join(deploymentsPath, stakingFiles[0]), "utf-8")
    );

    const baseContracts = stakingDeployment.baseContracts.contracts;
    const stakingContracts = stakingDeployment.stakingContracts;

    console.log("📋 載入合約地址...");
    console.log("   使用者 1:", user1.address);
    console.log();

    try {
        const scmhVault = await ethers.getContractAt("StakingVault", stakingContracts.scmhStakingVault);
        const sHF = await ethers.getContractAt("sHFToken", stakingContracts.sHFToken);
        const kycGate = await ethers.getContractAt("BasicKYCGate", baseContracts.BasicKYCGate);

        // ========================================
        // 1. 授予用戶 KYC
        // ========================================
        console.log("1️⃣ 授予用戶 KYC...");
        const kycDuration = 365 * 24 * 60 * 60; // 1年
        const tx1 = await kycGate.grantKYC(user1.address, kycDuration);
        await tx1.wait();
        console.log("✅ 使用者 1 已授予 KYC");
        console.log();

        // ========================================
        // 2. 模擬使用者擁有碎片代幣
        // ========================================
        console.log("2️⃣ 模擬持有碎片代幣...");
        
        // 注意：這裡需要實際的碎片代幣地址
        // 假設我們已經有了碎片代幣（從碎片化流程獲得）
        const mockFragmentAddress = "0x..."; // TODO: 替換為實際地址
        
        console.log("⚠️  警告：請先替換 mockFragmentAddress 為實際碎片代幣地址");
        console.log("   或跳過此步驟，直接測試領取功能");
        console.log();

        // 模擬餘額
        const stakeAmount = ethers.parseEther("100");
        console.log("   模擬餘額:", ethers.formatEther(stakeAmount), "碎片");

        // ========================================
        // 3. 使用者質押
        // ========================================
        console.log("3️⃣ 使用者質押...");
        
        // 注意：實際需要 approve + transfer
        // await (await fragmentToken.approve(scmhVault.target, stakeAmount)).wait();
        // await (await scmhVault.deposit(stakeAmount, 6)).wait();
        
        console.log("   模擬質押:", ethers.formatEther(stakeAmount), "碎片，鎖定 6 個月");
        console.log("   ⚠️  實際執行需取消註解上述程式碼");
        console.log();

        // ========================================
        // 4. 管理員注入收益
        // ========================================
        console.log("4️⃣ 管理員注入收益...");

        const rewardAmount = ethers.parseEther("10");
        const tx2 = await sHF.transfer(scmhVault.target, rewardAmount);
        await tx2.wait();
        console.log("✅ 已轉入獎勵:", ethers.formatEther(rewardAmount), "sHF");

        const tx3 = await scmhVault.notifyRewardAmount(rewardAmount);
        await tx3.wait();
        console.log("✅ 收益已注入 StakingVault");
        console.log();

        // ========================================
        // 5. 查詢待領收益
        // ========================================
        console.log("5️⃣ 查詢待領收益...");

        const pending1 = await scmhVault.pendingReward(user1.address);
        console.log("   使用者 1 待領收益:", ethers.formatEther(pending1), "sHF");

        const [amount, lockedUntil, rewardDebt, lockMonths, pending] = await scmhVault.getUserInfo(user1.address);
        console.log("   質押數量:", ethers.formatEther(amount));
        console.log("   解鎖時間:", new Date(Number(lockedUntil) * 1000).toLocaleString());
        console.log("   鎖定期:", lockMonths, "月");
        console.log();

        // ========================================
        // 6. 使用者領取獎勵（如果已有質押）
        // ========================================
        if (amount > 0n) {
            console.log("6️⃣ 使用者領取獎勵...");

            const tx4 = await scmhVault.connect(user1).claim();
            await tx4.wait();
            console.log("✅ 獎勵已領取");

            const userSHFBalance = await sHF.balanceOf(user1.address);
            console.log("   使用者 sHF 餘額:", ethers.formatEther(userSHFBalance));
            console.log();
        }

        // ========================================
        // 7. 顯示摘要
        // ========================================
        console.log("=".repeat(70));
        console.log("🎉 測試流程完成！");
        console.log("=".repeat(70));

        console.log("\n📊 系統狀態：");
        console.log("   質押池地址:", stakingContracts.scmhStakingVault);
        console.log("   獎勵代幣:", stakingContracts.sHFToken);
        console.log("   總質押量:", ethers.formatEther(await scmhVault.totalStaked()));
        
        const accRewardPerShare = await scmhVault.accRewardPerShare();
        console.log("   累積獎勵指數:", ethers.formatEther(accRewardPerShare));

        console.log("\n💡 注意事項：");
        console.log("   - 完整測試需要實際的碎片代幣");
        console.log("   - 解鎖後才能提取質押");
        console.log("   - 領取會自動鑄造獎勵代幣");
        console.log();

    } catch (error: any) {
        console.error("\n❌ 測試失敗:", error.message);
        throw error;
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });

