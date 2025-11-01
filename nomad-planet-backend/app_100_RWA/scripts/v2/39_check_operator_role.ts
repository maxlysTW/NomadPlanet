import { ethers } from "hardhat";

async function main() {
    console.log("🔍 檢查 OPERATOR_ROLE 權限...\n");
    
    const vaultFactoryAddress = "0xAAa4c3245D69126760076EE965066900E7Efd5E4";
    const deployerAddress = "0x43Cd10Fa65b6eDC4E0cAB4847CF181BD110E01a9";
    
    const [deployer] = await ethers.getSigners();
    const VaultFactory = await ethers.getContractFactory("VaultFactory");
    const vaultFactory = VaultFactory.attach(vaultFactoryAddress);
    
    console.log("檢查部署者:", deployerAddress);
    console.log("VaultFactory:", vaultFactoryAddress, "\n");
    
    // 檢查 OPERATOR_ROLE
    const OPERATOR_ROLE = await vaultFactory.OPERATOR_ROLE();
    console.log("OPERATOR_ROLE:", OPERATOR_ROLE);
    
    const hasRole = await vaultFactory.hasRole(OPERATOR_ROLE, deployerAddress);
    console.log("部署者是否有 OPERATOR_ROLE:", hasRole);
    
    if (!hasRole) {
        console.log("\n⚠️  需要授予 OPERATOR_ROLE");
        console.log("正在授予...");
        
        const tx = await vaultFactory.grantRole(OPERATOR_ROLE, deployerAddress);
        console.log("交易 Hash:", tx.hash);
        await tx.wait();
        console.log("✅ OPERATOR_ROLE 已授予");
    } else {
        console.log("✅ 已有 OPERATOR_ROLE");
    }
    
    console.log("\n💡 請重新嘗試碎片化操作");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });


