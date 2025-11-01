import { ethers } from "hardhat";
import { config } from "../config";

async function main() {
    console.log("🚀 重新部署 FixedPriceFractionSale 合約...\n");
    
    const [deployer] = await ethers.getSigners();
    console.log("部署者:", deployer.address);
    
    // 從最新 Zircuit 部署紀錄自動取得合約地址
    const deployment = require("../../deployments/complete-platform-zircuitTestnet-1761829555632.json");
    const VaultFactoryAddress = deployment.contracts.VaultFactory;
    const TreasuryAddress = deployment.contracts.Treasury;
    console.log("VaultFactory:", VaultFactoryAddress);
    console.log("Treasury:", TreasuryAddress, "\n");
    
    // 部署 FixedPriceFractionSale
    console.log("部署 FixedPriceFractionSale...");
    const FixedPriceFractionSale = await ethers.getContractFactory("FixedPriceFractionSale");
    const fixedSale = await FixedPriceFractionSale.deploy(VaultFactoryAddress, TreasuryAddress);
    await fixedSale.waitForDeployment();
    
    const fixedSaleAddress = await fixedSale.getAddress();
    console.log("✅ FixedPriceFractionSale 已部署:", fixedSaleAddress);
    
    // 授予 OPERATOR_ROLE
    console.log("\n授予 OPERATOR_ROLE...");
    const Treasury = await ethers.getContractFactory("Treasury");
    const treasury = Treasury.attach(TreasuryAddress);
    const OPERATOR_ROLE = await treasury.OPERATOR_ROLE();
    
    const tx = await treasury.grantRole(OPERATOR_ROLE, fixedSaleAddress);
    await tx.wait();
    console.log("✅ OPERATOR_ROLE 已授予");
    
    console.log("\n📝 部署完成！");
    console.log("新 FixedPriceFractionSale 地址:", fixedSaleAddress);
    console.log("\n💡 下一步：");
    console.log("1. 更新 frontend/config.js 中的 FixedPriceFractionSale 地址");
    console.log("2. 在新的銷售記錄上測試購買");
    console.log("3. 驗證 landSalesTotal 正確增加");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });


