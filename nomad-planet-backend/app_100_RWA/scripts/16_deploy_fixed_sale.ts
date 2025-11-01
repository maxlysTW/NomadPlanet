import { ethers } from "hardhat";

async function main() {
    console.log("🚀 部署 FixedPriceFractionSale 合約...\n");

    const [deployer] = await ethers.getSigners();
    console.log("部署者地址:", deployer.address, "\n");

    // 獲取已部署的合約地址
    const VAULT_FACTORY_ADDRESS = "0xe9Ef7bc11B5CCb02be89e5B88Bdb633342F2e79c"; // 請替換為實際地址
    const TREASURY_ADDRESS = "0xDECc5541A7Ae8Bc8e38c1E676625d28403Eb4457"; // 請替換為實際地址

    // 1. 部署 FixedPriceFractionSale
    console.log("1️⃣ 部署 FixedPriceFractionSale...");
    const FixedPriceFractionSale = await ethers.getContractFactory("FixedPriceFractionSale");
    const sale = await FixedPriceFractionSale.deploy(VAULT_FACTORY_ADDRESS, TREASURY_ADDRESS);
    await sale.waitForDeployment();
    const saleAddress = await sale.getAddress();
    console.log("✅ FixedPriceFractionSale 已部署:", saleAddress, "\n");

    console.log("📋 部署完成！");
    console.log("FixedPriceFractionSale 地址:", saleAddress, "\n");
    console.log("請更新 frontend/config.js 中的 FixedPriceFractionSale 地址");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});






