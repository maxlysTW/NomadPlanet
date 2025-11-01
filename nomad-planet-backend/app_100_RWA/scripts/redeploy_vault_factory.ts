import { ethers } from "hardhat";

async function main() {
    console.log("🚀 重新部署 VaultFactory 合約（包含新的 fractionalize 函數）...\n");
    
    const [deployer] = await ethers.getSigners();
    console.log("部署者地址:", deployer.address);
    
    // 現有的 AssetRegistry721 地址
    const ASSET_REGISTRY_ADDRESS = "0xe7daAC41801405ccdC64831E1d620df2a692e53d";
    
    // 部署新的 VaultFactory
    console.log("\n1️⃣ 部署 VaultFactory...");
    const VaultFactory = await ethers.getContractFactory("VaultFactory");
    const vaultFactory = await VaultFactory.deploy(ASSET_REGISTRY_ADDRESS);
    await vaultFactory.waitForDeployment();
    const vaultFactoryAddress = await vaultFactory.getAddress();
    
    console.log("✅ VaultFactory 已部署:", vaultFactoryAddress);
    
    // 設置權限
    console.log("\n2️⃣ 設置權限...");
    const ADMIN_ROLE = await vaultFactory.ADMIN_ROLE();
    const OPERATOR_ROLE = await vaultFactory.OPERATOR_ROLE();
    
    console.log("   部署者是否已有 ADMIN_ROLE:", await vaultFactory.hasRole(ADMIN_ROLE, deployer.address));
    console.log("   部署者是否已有 OPERATOR_ROLE:", await vaultFactory.hasRole(OPERATOR_ROLE, deployer.address));
    
    // 授予權限（如果需要的話）
    if (!(await vaultFactory.hasRole(ADMIN_ROLE, deployer.address))) {
        await (await vaultFactory.grantRole(ADMIN_ROLE, deployer.address)).wait();
        console.log("   ✅ 已授予 ADMIN_ROLE");
    }
    
    if (!(await vaultFactory.hasRole(OPERATOR_ROLE, deployer.address))) {
        await (await vaultFactory.grantRole(OPERATOR_ROLE, deployer.address)).wait();
        console.log("   ✅ 已授予 OPERATOR_ROLE");
    }
    
    // 設置 VaultFactory 到 Registry
    console.log("\n3️⃣ 設置 VaultFactory 到 Registry...");
    const AssetRegistry = await ethers.getContractFactory("AssetRegistry721");
    const registry = AssetRegistry.attach(ASSET_REGISTRY_ADDRESS);
    
    await (await registry.setVaultFactory(vaultFactoryAddress)).wait();
    console.log("   ✅ VaultFactory 已設置到 Registry");
    
    console.log("\n📋 部署完成！");
    console.log("VaultFactory 地址:", vaultFactoryAddress);
    console.log("\n請更新 frontend/config.js 中的 VaultFactory 地址");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });

