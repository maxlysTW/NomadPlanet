import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

/**
 * 轉移 SPOD 代幣到 FundraisingSale 合約（根據前端設定的 maxSupply）
 */
async function main() {
    console.log("🚀 轉移 SPOD 代幣到 FundraisingSale 合約...\n");
    
    const [deployer] = await ethers.getSigners();
    console.log("操作者:", deployer.address);
    
    const balance = await ethers.provider.getBalance(deployer.address);
    console.log("ETH 餘額:", ethers.formatEther(balance), "ETH\n");
    
    // 合約地址
    const spodAddress = "0xFa851Efe8426aD3a16fC37bC56860A6aC5733742";
    const fundraisingSaleAddress = "0xE975504D80073bEE3579236d9BF3Ce725aFCB9bD";
    
    console.log("SPOD Token:", spodAddress);
    console.log("FundraisingSale:", fundraisingSaleAddress, "\n");
    
    // 讀取 SPOD Token 合約
    const spodABI = [
        "function name() external view returns (string)",
        "function symbol() external view returns (string)",
        "function balanceOf(address account) external view returns (uint256)",
        "function transfer(address to, uint256 amount) external returns (bool)",
        "function totalSupply() external view returns (uint256)"
    ];
    
    // 讀取 FundraisingSale 合約（查看當前的 maxSPODForSale）
    const fundraisingSaleABI = [
        "function maxSPODForSale() external view returns (uint256)",
        "function saleActive() external view returns (bool)"
    ];
    
    const spod = await ethers.getContractAt(spodABI, spodAddress);
    const fundraisingSale = await ethers.getContractAt(fundraisingSaleABI, fundraisingSaleAddress);
    
    // 查詢部署者的 SPOD 餘額
    const deployerBalance = await spod.balanceOf(deployer.address);
    console.log("部署者 SPOD 餘額:", ethers.formatEther(deployerBalance), "SPOD");
    
    // 查詢合約的 SPOD 餘額
    const contractBalance = await spod.balanceOf(fundraisingSaleAddress);
    console.log("合約 SPOD 餘額:", ethers.formatEther(contractBalance), "SPOD");
    
    // 讀取前端配置中的 maxSupply (硬編碼示例)
    // 從前端讀取的 maxSupply: 10000 SPOD
    const maxSupply = ethers.parseEther("10000"); // 改為前端設定的值
    
    try {
        // 也可以嘗試讀取合約中已設定的 maxSPODForSale
        const maxSPODForSale = await fundraisingSale.maxSPODForSale();
        console.log("合約設定 maxSPODForSale:", ethers.formatEther(maxSPODForSale), "SPOD");
        
        // 使用較大的值（前端設定或合約設定）
        const requiredAmount = maxSPODForSale > maxSupply ? maxSPODForSale : maxSupply;
        console.log("需要 SPOD 總量:", ethers.formatEther(requiredAmount), "SPOD");
        
        // 檢查是否需要轉移
        if (contractBalance >= requiredAmount) {
            console.log("\n✅ 合約已有足夠的 SPOD，無需轉移");
            console.log(`   現有: ${ethers.formatEther(contractBalance)}`);
            console.log(`   需要: ${ethers.formatEther(requiredAmount)}`);
            return;
        }
        
        const needed = requiredAmount - contractBalance;
        console.log("需要轉移:", ethers.formatEther(needed), "SPOD\n");
        
        if (deployerBalance < needed) {
            console.log("❌ 部署者餘額不足");
            console.log(`   需要: ${ethers.formatEther(needed)}`);
            console.log(`   擁有: ${ethers.formatEther(deployerBalance)}`);
            return;
        }
        
        // 轉移所需的數量
        console.log(`準備轉移 ${ethers.formatEther(needed)} SPOD 到合約...\n`);
        
        const tx = await spod.transfer(fundraisingSaleAddress, needed);
        console.log("   交易 Hash:", tx.hash);
        await tx.wait();
        console.log("   ✅ 轉移成功\n");
        
        // 驗證餘額
        const newContractBalance = await spod.balanceOf(fundraisingSaleAddress);
        const newDeployerBalance = await spod.balanceOf(deployer.address);
        
        console.log("✅ 轉移完成！");
        console.log("   合約 SPOD 餘額:", ethers.formatEther(newContractBalance), "SPOD");
        console.log("   部署者剩餘:", ethers.formatEther(newDeployerBalance), "SPOD");
        
        // 保存記錄
        const record = {
            timestamp: new Date().toISOString(),
            from: deployer.address,
            to: fundraisingSaleAddress,
            amount: needed.toString(),
            contractBalance: newContractBalance.toString(),
            txHash: tx.hash,
            reason: "Transfer based on maxSPODForSale requirement"
        };
        
        const outputPath = path.join(__dirname, `../../deployments/spod-transfer-${Date.now()}.json`);
        fs.writeFileSync(outputPath, JSON.stringify(record, null, 2));
        
        console.log("\n📝 轉移記錄已保存:", outputPath);
        console.log("\n✅ 現在可以開始 SPOD 募資了！");
        
    } catch (error: any) {
        console.log("⚠️  無法讀取合約設定，將轉移全部餘額...");
        console.log("錯誤:", error.message);
        
        if (deployerBalance == BigInt(0)) {
            console.log("\n❌ 部署者沒有 SPOD 代幣，無法轉移");
            return;
        }
        
        // 轉移全部餘額
        console.log(`準備轉移 ${ethers.formatEther(deployerBalance)} SPOD 到合約...\n`);
        
        const tx = await spod.transfer(fundraisingSaleAddress, deployerBalance);
        console.log("   交易 Hash:", tx.hash);
        await tx.wait();
        console.log("   ✅ 轉移成功");
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("\n❌ 轉移失敗:", error);
        process.exit(1);
    });

