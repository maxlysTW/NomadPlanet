import { ethers } from "hardhat";

async function main() {
    console.log("🔍 檢查 SPOD 募資狀態...\n");
    
    const fundraisingSaleAddress = "0xE975504D80073bEE3579236d9BF3Ce725aFCB9bD";
    const [deployer] = await ethers.getSigners();
    
    console.log("合約地址:", fundraisingSaleAddress);
    console.log("查詢者:", deployer.address, "\n");
    
    const fundraisingSale = await ethers.getContractAt([
        "function saleActive() external view returns (bool)",
        "function maxSPODForSale() external view returns (uint256)",
        "function price() external view returns (uint256)",
        "function startTime() external view returns (uint256)",
        "function endTime() external view returns (uint256)"
    ], fundraisingSaleAddress);
    
    try {
        const saleActive = await fundraisingSale.saleActive();
        console.log("銷售狀態:", saleActive ? "✅ 進行中" : "❌ 未開始");
        
        if (saleActive) {
            const maxSPOD = await fundraisingSale.maxSPODForSale();
            const price = await fundraisingSale.price();
            const startTime = await fundraisingSale.startTime();
            const endTime = await fundraisingSale.endTime();
            
            console.log("\n銷售詳情：");
            console.log("最大供應量:", ethers.formatEther(maxSPOD), "SPOD");
            console.log("價格:", ethers.formatEther(price), "ETH/SPOD");
            console.log("開始時間:", new Date(Number(startTime) * 1000).toLocaleString());
            console.log("結束時間:", new Date(Number(endTime) * 1000).toLocaleString());
        }
    } catch (error: any) {
        console.error("查詢失敗:", error.message);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });



