import { ethers } from "hardhat";

async function main() {
    console.log("🔐 設置合約權限...\n");
    
    const [deployer] = await ethers.getSigners();
    console.log("部署者地址:", deployer.address);
    
    // 合約地址（更新為最新部署的地址）
    const ASSET_REGISTRY_ADDRESS = "0xe7daAC41801405ccdC64831E1d620df2a692e53d";
    const VAULT_FACTORY_ADDRESS = "0xAAa4c3245D69126760076EE965066900E7Efd5E4";
    const FUNDRAISING_SALE_ADDRESS = "0xE975504D80073bEE3579236d9BF3Ce725aFCB9bD";
    const TREASURY_ADDRESS = "0xDECc5541A7Ae8Bc8e38c1E676625d28403Eb4457";
    
    // 獲取合約實例
    const AssetRegistry = await ethers.getContractFactory("AssetRegistry721");
    const VaultFactory = await ethers.getContractFactory("VaultFactory");
    const FundraisingSale = await ethers.getContractFactory("FundraisingSale");
    const Treasury = await ethers.getContractFactory("Treasury");
    
    const assetRegistry = AssetRegistry.attach(ASSET_REGISTRY_ADDRESS);
    const vaultFactory = VaultFactory.attach(VAULT_FACTORY_ADDRESS);
    const fundraisingSale = FundraisingSale.attach(FUNDRAISING_SALE_ADDRESS);
    const treasury = Treasury.attach(TREASURY_ADDRESS);
    
    console.log("📋 合約實例已獲取");
    
    // 設置 AssetRegistry 權限
    console.log("\n1️⃣ 設置 AssetRegistry 權限...");
    
    try {
        // 授予 MINTER_ROLE 給部署者
        const MINTER_ROLE = await assetRegistry.MINTER_ROLE();
        console.log("   MINTER_ROLE:", MINTER_ROLE);
        
        const hasMinterRole = await assetRegistry.hasRole(MINTER_ROLE, deployer.address);
        console.log("   部署者是否有 MINTER_ROLE:", hasMinterRole);
        
        if (!hasMinterRole) {
            console.log("   授予 MINTER_ROLE 給部署者...");
            const tx = await assetRegistry.grantRole(MINTER_ROLE, deployer.address);
            await tx.wait();
            console.log("   ✅ MINTER_ROLE 已授予");
        } else {
            console.log("   ✅ 部署者已有 MINTER_ROLE");
        }
        
        // 授予 OPERATOR_ROLE 給 VaultFactory
        const OPERATOR_ROLE = await assetRegistry.OPERATOR_ROLE();
        console.log("   OPERATOR_ROLE:", OPERATOR_ROLE);
        
        const hasOperatorRole = await assetRegistry.hasRole(OPERATOR_ROLE, VAULT_FACTORY_ADDRESS);
        console.log("   VaultFactory 是否有 OPERATOR_ROLE:", hasOperatorRole);
        
        if (!hasOperatorRole) {
            console.log("   授予 OPERATOR_ROLE 給 VaultFactory...");
            const tx = await assetRegistry.grantRole(OPERATOR_ROLE, VAULT_FACTORY_ADDRESS);
            await tx.wait();
            console.log("   ✅ OPERATOR_ROLE 已授予");
        } else {
            console.log("   ✅ VaultFactory 已有 OPERATOR_ROLE");
        }
        
    } catch (error) {
        console.error("   ❌ AssetRegistry 權限設置失敗:", error);
    }
    
    // 設置 VaultFactory 權限
    console.log("\n2️⃣ 設置 VaultFactory 權限...");
    
    try {
        // 授予 ADMIN_ROLE 給部署者
        const ADMIN_ROLE = await vaultFactory.ADMIN_ROLE();
        console.log("   ADMIN_ROLE:", ADMIN_ROLE);
        
        const hasAdminRole = await vaultFactory.hasRole(ADMIN_ROLE, deployer.address);
        console.log("   部署者是否有 ADMIN_ROLE:", hasAdminRole);
        
        if (!hasAdminRole) {
            console.log("   授予 ADMIN_ROLE 給部署者...");
            const tx = await vaultFactory.grantRole(ADMIN_ROLE, deployer.address);
            await tx.wait();
            console.log("   ✅ ADMIN_ROLE 已授予");
        } else {
            console.log("   ✅ 部署者已有 ADMIN_ROLE");
        }
        
        const OPERATOR_ROLE = await vaultFactory.OPERATOR_ROLE();
        console.log("   OPERATOR_ROLE:", OPERATOR_ROLE);
        
        const hasOperatorRole = await vaultFactory.hasRole(OPERATOR_ROLE, deployer.address);
        console.log("   部署者是否有 OPERATOR_ROLE:", hasOperatorRole);
        
        if (!hasOperatorRole) {
            console.log("   授予 OPERATOR_ROLE 給部署者...");
            const tx = await vaultFactory.grantRole(OPERATOR_ROLE, deployer.address);
            await tx.wait();
            console.log("   ✅ OPERATOR_ROLE 已授予");
        } else {
            console.log("   ✅ 部署者已有 OPERATOR_ROLE");
        }
        
    } catch (error) {
        console.error("   ❌ VaultFactory 權限設置失敗:", error);
    }
    
    // 設置 FundraisingSale 權限
    console.log("\n3️⃣ 設置 FundraisingSale 權限...");
    
    try {
        const OPERATOR_ROLE = await fundraisingSale.OPERATOR_ROLE();
        console.log("   OPERATOR_ROLE:", OPERATOR_ROLE);
        
        const hasOperatorRole = await fundraisingSale.hasRole(OPERATOR_ROLE, deployer.address);
        console.log("   部署者是否有 OPERATOR_ROLE:", hasOperatorRole);
        
        if (!hasOperatorRole) {
            console.log("   授予 OPERATOR_ROLE 給部署者...");
            const tx = await fundraisingSale.grantRole(OPERATOR_ROLE, deployer.address);
            await tx.wait();
            console.log("   ✅ OPERATOR_ROLE 已授予");
        } else {
            console.log("   ✅ 部署者已有 OPERATOR_ROLE");
        }
        
    } catch (error) {
        console.error("   ❌ FundraisingSale 權限設置失敗:", error);
    }
    
    // 設置 Treasury 權限
    console.log("\n4️⃣ 設置 Treasury 權限...");
    
    try {
        const TREASURER_ROLE = await treasury.TREASURER_ROLE();
        console.log("   TREASURER_ROLE:", TREASURER_ROLE);
        
        const hasTreasurerRole = await treasury.hasRole(TREASURER_ROLE, deployer.address);
        console.log("   部署者是否有 TREASURER_ROLE:", hasTreasurerRole);
        
        if (!hasTreasurerRole) {
            console.log("   授予 TREASURER_ROLE 給部署者...");
            const tx = await treasury.grantRole(TREASURER_ROLE, deployer.address);
            await tx.wait();
            console.log("   ✅ TREASURER_ROLE 已授予");
        } else {
            console.log("   ✅ 部署者已有 TREASURER_ROLE");
        }
        
    } catch (error) {
        console.error("   ❌ Treasury 權限設置失敗:", error);
    }
    
    console.log("\n✅ 權限設置完成！");
    console.log("\n💡 現在您可以：");
    console.log("1. 使用管理員平台鑄造 NFT");
    console.log("2. 執行資產碎片化");
    console.log("3. 管理 SPOD 募資");
    console.log("4. 執行收益分配");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });

