import { ethers } from "hardhat";

async function main() {
    console.log("🧪 測試 _getAssetType 函數...\n");
    
    const fixedPriceSaleAddress = "0xf45cA481d931003cB21D723AC56FfB42fD213f86";
    const tokenId = 11;
    
    const FixedPriceFractionSale = await ethers.getContractFactory("FixedPriceFractionSale");
    const fixedSale = FixedPriceFractionSale.attach(fixedPriceSaleAddress);
    
    console.log("檢查 tokenId 11 的資產類型...");
    
    // 獲取 VaultFactory
    const vaultFactory = await fixedSale.vaultFactory();
    console.log("VaultFactory:", vaultFactory);
    
    // 獲取 AssetRegistry721
    const VaultFactoryABI = ["function registry() view returns (address)"];
    const vf = new ethers.Contract(vaultFactory, VaultFactoryABI, ethers.provider);
    const registryAddress = await vf.registry();
    console.log("AssetRegistry721:", registryAddress);
    
    // 獲取資產信息
    const AssetRegistryABI = [
        "function getAssetInfo(uint256 tokenId) view returns (tuple(bytes32 assetType, uint256 costWei, address vault, address fractionToken, bool fractionalized))"
    ];
    const registry = new ethers.Contract(registryAddress, AssetRegistryABI, ethers.provider);
    const assetInfo = await registry.getAssetInfo(tokenId);
    
    console.log("\n資產信息:");
    console.log("  assetType:", assetInfo.assetType);
    console.log("  costWei:", assetInfo.costWei.toString());
    console.log("  vault:", assetInfo.vault);
    console.log("  fractionToken:", assetInfo.fractionToken);
    console.log("  fractionalized:", assetInfo.fractionalized);
    
    // 檢查是否為 LAND
    const landHash = ethers.keccak256(ethers.toUtf8Bytes("LAND"));
    console.log("\nLAND hash:", landHash);
    console.log("assetType hash:", assetInfo.assetType);
    console.log("是否為 LAND:", assetInfo.assetType === landHash);
    
    // 手動計算 assetType
    const expectedAssetType = (assetInfo.assetType === landHash) ? 1 : 0;
    console.log("\n預期的 assetType (0=SCMH, 1=LAND):", expectedAssetType);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });

