import { ethers } from "hardhat";

/**
 * 轉移指定數量的 SPOD 代幣到 FundraisingSale 合約
 */
async function main() {
    console.log("🚀 轉移 SPOD 代幣到 FundraisingSale 合約...\n");
    
    const [deployer] = await ethers.getSigners();
    console.log("操作者:", deployer.address);
    
    // 合約地址
    const spodAddress = "0xFa851Efe8426aD3a16fC37bC56860A6aC5733742";
    const fundraisingSaleAddress = "0xE975504D80073bEE3579236d9BF3Ce725aFCB9bD";
    
    console.log("SPOD Token:", spodAddress);
    console.log("FundraisingSale:", fundraisingSaleAddress, "\n");
    
    // 讀取 SPOD Token 合約
    const spodABI = [
        "function balanceOf(address account) external view returns (uint256)",
        "function transfer(address to, uint256 amount) external returns (bool)"
    ];
    
    const spod = await ethers.getContractAt(spodABI, spodAddress);
    
    // 查詢當前餘額
    const deployerBalance = await spod.balanceOf(deployer.address);
    console.log("部署者 SPOD 餘額:", ethers.formatEther(deployerBalance), "SPOD");
    
    const contractBalance = await spod.balanceOf(fundraisingSaleAddress);
    console.log("合約 SPOD 餘額:", ethers.formatEther(contractBalance), "SPOD\n");
    
    // 設定需要的數量
    const requiredAmount = ethers.parseEther("10000"); // 10,000 SPOD
    console.log("需要轉移:", ethers.formatEther(requiredAmount), "SPOD\n");
    
    // 檢查部署者是否有足夠代幣
    // 需要從 FundraisingSale 合約轉出代幣
    const fundraisingSaleABI = [
        "function owner() external view returns (address)"
    ];
    
    try {
        // 檢查是否合約已有足夠代幣
        if (contractBalance >= requiredAmount) {
            console.log("✅ 合約已有足夠的 SPOD，無需轉移");
            console.log(`   現有: ${ethers.formatEther(contractBalance)}`);
            console.log(`   需要: ${ethers.formatEther(requiredAmount)}`);
            return;
        }
        
        // 嘗試從合約本身的餘額轉移
        // 這裡需要先將 SPOD 代幣存入 FundraisingSale 合約
        
        if (deployerBalance < requiredAmount) {
            console.log("❌ 部署者沒有足夠的 SPOD");
            console.log(`   需要: ${ethers.formatEther(requiredAmount)}`);
            console.log(`   擁有: ${ethers.formatEther(deployerBalance)}`);
            console.log("\n💡 需要先鑄造或獲取 SPOD 代幣");
            console.log("   可以使用以下命令鑄造：");
            console.log(`   npx hardhat run scripts/mint_spod.ts --network arbitrumSepolia`);
            return;
        }
        
        // 轉移代幣
        console.log("1️⃣ 轉移 SPOD 代幣...");
        const tx = await spod.transfer(fundraisingSaleAddress, requiredAmount);
        console.log("   交易 Hash:", tx.hash);
        await tx.wait();
        console.log("   ✅ 轉移成功\n");
        
        // 驗證餘額
        const newContractBalance = await spod.balanceOf(fundraisingSaleAddress);
        console.log("✅ 轉移完成！");
        console.log("   合約 SPOD 餘額:", ethers.formatEther(newContractBalance), "SPOD");
        
        console.log("\n✅ 現在可以開始 SPOD 募資了！");
        console.log("\n📝 注意：您設定的 maxSupply 應為 <= 10,000");
        
    } catch (error: any) {
        console.error("\n❌ 轉移失敗:", error.message);
        
        if (error.message.includes("insufficient funds")) {
            console.log("\n💡 建議：");
            console.log("1. 檢查 SPOD 代幣餘額");
            console.log("2. 如果需要鑄造，請先鑄造足夠的代幣");
            console.log(`3. SPOD 合約地址: ${spodAddress}`);
        }
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("\n❌ 錯誤:", error);
        process.exit(1);
    });



