import { ethers } from "hardhat";

async function main() {
    console.log("🔍 檢查 VaultFactory 配置...\n");
    
    const assetRegistryAddress = "0xe7daAC41801405ccdC64831E1d620df2a692e53d";
    const vaultFactoryAddress = "0xAAa4c3245D69126760076EE965066900E7Efd5E4";
    
    const [deployer] = await ethers.getSigners();
    const AssetRegistry721 = await ethers.getContractFactory("AssetRegistry721");
    const VaultFactory = await ethers.getContractFactory("VaultFactory");
    
    const assetRegistry = AssetRegistry721.attach(assetRegistryAddress);
    const vaultFactory = VaultFactory.attach(vaultFactoryAddress);
    
    console.log("AssetRegistry721:", assetRegistryAddress);
    console.log("VaultFactory:", vaultFactoryAddress, "\n");
    
    // 1. 檢查 AssetRegistry721 中設置的 vaultFactory
    try {
        const registryVaultFactory = await assetRegistry.vaultFactory();
        console.log("AssetRegistry721.vaultFactory:", registryVaultFactory);
        console.log("是否匹配:", registryVaultFactory.toLowerCase() === vaultFactoryAddress.toLowerCase());
        
        if (registryVaultFactory.toLowerCase() !== vaultFactoryAddress.toLowerCase()) {
            console.log("\n⚠️  需要更新 AssetRegistry721 的 vaultFactory");
        } else {
            console.log("✅ vaultFactory 配置正確");
        }
    } catch (error: any) {
        console.log("❌ 無法讀取:", error.message);
    }
    
    // 2. 檢查 VaultFactory 中設置的 registry
    try {
        const factoryRegistry = await vaultFactory.registry();
        console.log("\nVaultFactory.registry:", factoryRegistry);
        console.log("是否匹配:", factoryRegistry.toLowerCase() === assetRegistryAddress.toLowerCase());
        
        if (factoryRegistry.toLowerCase() !== assetRegistryAddress.toLowerCase()) {
            console.log("\n⚠️  需要更新 VaultFactory 的 registry");
        } else {
            console.log("✅ registry 配置正確");
        }
    } catch (error: any) {
        console.log("❌ 無法讀取:", error.message);
    }
    
    // 3. 建議修復
    console.log("\n💡 建議：");
    console.log("如果配置不匹配，請運行配置腳本來更新");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });


