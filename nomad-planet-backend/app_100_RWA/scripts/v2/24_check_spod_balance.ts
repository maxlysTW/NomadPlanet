import { ethers } from "hardhat";

async function main() {
    const spodAddress = "0xFa851Efe8426aD3a16fC37bC56860A6aC5733742";
    const fundraisingSaleAddress = "0xE975504D80073bEE3579236d9BF3Ce725aFCB9bD";
    
    const [deployer] = await ethers.getSigners();
    console.log("部署者:", deployer.address);
    console.log("SPOD Token:", spodAddress);
    console.log("FundraisingSale:", fundraisingSaleAddress, "\n");
    
    // 讀取餘額
    const spod = await ethers.getContractAt([
        "function balanceOf(address account) external view returns (uint256)"
    ], spodAddress);
    
    const contractBalance = await spod.balanceOf(fundraisingSaleAddress);
    const deployerBalance = await spod.balanceOf(deployer.address);
    
    console.log("合約 SPOD 餘額:", ethers.formatEther(contractBalance), "SPOD");
    console.log("部署者 SPOD 餘額:", ethers.formatEther(deployerBalance), "SPOD\n");
    
    // 檢查是否需要轉移
    const requiredAmount = ethers.parseEther("10000");
    
    if (contractBalance >= requiredAmount) {
        console.log("✅ 合約已有足夠 SPOD");
    } else {
        const needed = requiredAmount - contractBalance;
        console.log("⚠️  需要轉移:", ethers.formatEther(needed), "SPOD");
        
        if (deployerBalance >= needed) {
            console.log("✅ 部署者有足夠代幣可以轉移");
        } else {
            console.log("❌ 部署者代幣不足，需要:", ethers.formatEther(needed), "SPOD");
        }
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });



