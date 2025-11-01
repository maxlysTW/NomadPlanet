import { ethers } from "hardhat";

async function main() {
    console.log("🔧 修復 AssetRegistry721 的 vaultFactory 地址...\n");
    
    const assetRegistryAddress = "0xe7daAC41801405ccdC64831E1d620df2a692e53d";
    const vaultFactoryAddress = "0xAAa4c3245D69126760076EE965066900E7Efd5E4";
    
    const [deployer] = await ethers.getSigners();
    console.log("操作者:", deployer.address);
    
    const AssetRegistry721 = await ethers.getContractFactory("AssetRegistry721");
    const assetRegistry = AssetRegistry721.attach(assetRegistryAddress);
    
    console.log("AssetRegistry721:", assetRegistryAddress);
    console.log("新 VaultFactory:", vaultFactoryAddress, "\n");
    
    // 檢查當前設置的 vaultFactory
    const currentVaultFactory = await assetRegistry.vaultFactory();
    console.log("當前 vaultFactory:", currentVaultFactory);
    console.log("新 vaultFactory:", vaultFactoryAddress);
    
    if (currentVaultFactory.toLowerCase() === vaultFactoryAddress.toLowerCase()) {
        console.log("✅ vaultFactory 地址已正確");
        return;
    }
    
    // 更新 vaultFactory 地址
    console.log("\n更新 vaultFactory 地址...");
    const tx = await assetRegistry.setVaultFactory(vaultFactoryAddress);
    console.log("交易 Hash:", tx.hash);
    await tx.wait();
    console.log("✅ vaultFactory 地址已更新");
    
    // 驗證
    const newVaultFactory = await assetRegistry.vaultFactory();
    console.log("更新後的 vaultFactory:", newVaultFactory);
    
    console.log("\n💡 現在可以重新嘗試碎片化操作");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });


