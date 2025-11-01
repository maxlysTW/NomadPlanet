import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

/**
 * 部署 RWA V2 完整系統
 * 包含：Registry, Factory, FundPool, RevenueManager, KYCVerifier
 */
async function main() {
  console.log("\n" + "=".repeat(70));
  console.log("🚀 部署 RWA V2 完整系統");
  console.log("=".repeat(70) + "\n");

  const [deployer] = await ethers.getSigners();
  console.log("📍 部署者地址:", deployer.address);
  
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("💰 部署者餘額:", ethers.formatEther(balance), "ETH\n");

  const network = await ethers.provider.getNetwork();
  console.log("🌐 網路:", network.name, "Chain ID:", network.chainId.toString());
  console.log();

  // 部署記錄
  const deployment: any = {
    network: network.name,
    chainId: network.chainId.toString(),
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    contracts: {}
  };

  try {
    // 1. 部署 AssetRegistry721
    console.log("📦 步驟 1: 部署 AssetRegistry721...");
    const AssetRegistry721 = await ethers.getContractFactory("AssetRegistry721");
    const registry = await AssetRegistry721.deploy();
    await registry.waitForDeployment();
    const registryAddress = await registry.getAddress();
    console.log("✅ AssetRegistry721:", registryAddress);
    deployment.contracts.AssetRegistry721 = registryAddress;

    // 2. 部署 VaultFactory
    console.log("\n📦 步驟 2: 部署 VaultFactory...");
    const VaultFactory = await ethers.getContractFactory("VaultFactory");
    const factory = await VaultFactory.deploy(registryAddress);
    await factory.waitForDeployment();
    const factoryAddress = await factory.getAddress();
    console.log("✅ VaultFactory:", factoryAddress);
    deployment.contracts.VaultFactory = factoryAddress;

    // 3. 在 Registry 中設定 Factory
    console.log("\n⚙️  步驟 3: 配置 Registry...");
    const tx1 = await registry.setVaultFactory(factoryAddress);
    await tx1.wait();
    console.log("✅ VaultFactory 已設定");

    // 4. 部署 FundPool
    console.log("\n📦 步驟 4: 部署 FundPool...");
    const FundPool = await ethers.getContractFactory("FundPool");
    const fundPool = await FundPool.deploy();
    await fundPool.waitForDeployment();
    const fundPoolAddress = await fundPool.getAddress();
    console.log("✅ FundPool:", fundPoolAddress);
    deployment.contracts.FundPool = fundPoolAddress;

    // 5. 部署 RevenueManager
    console.log("\n📦 步驟 5: 部署 RevenueManager...");
    const RevenueManager = await ethers.getContractFactory("RevenueManager");
    const revenueManager = await RevenueManager.deploy();
    await revenueManager.waitForDeployment();
    const revenueManagerAddress = await revenueManager.getAddress();
    console.log("✅ RevenueManager:", revenueManagerAddress);
    deployment.contracts.RevenueManager = revenueManagerAddress;

    // 6. 部署 KYCVerifier
    console.log("\n📦 步驟 6: 部署 KYCVerifier...");
    const KYCVerifier = await ethers.getContractFactory("KYCVerifier");
    const kycVerifier = await KYCVerifier.deploy();
    await kycVerifier.waitForDeployment();
    const kycVerifierAddress = await kycVerifier.getAddress();
    console.log("✅ KYCVerifier:", kycVerifierAddress);
    deployment.contracts.KYCVerifier = kycVerifierAddress;

    // 7. 設定單位價格
    console.log("\n⚙️  步驟 7: 設定單位價格...");
    
    // LAND: 每份 0.01 ETH (10^16 Wei)
    const landUnitPrice = ethers.parseEther("0.01");
    const tx2 = await factory.setUnitPrice(
      await registry.ASSET_TYPE_LAND(),
      landUnitPrice
    );
    await tx2.wait();
    console.log("✅ LAND 單位價格:", ethers.formatEther(landUnitPrice), "ETH");

    // HOUSE: 每份 0.001 ETH (10^15 Wei)
    const houseUnitPrice = ethers.parseEther("0.001");
    const tx3 = await factory.setUnitPrice(
      await registry.ASSET_TYPE_HOUSE(),
      houseUnitPrice
    );
    await tx3.wait();
    console.log("✅ HOUSE 單位價格:", ethers.formatEther(houseUnitPrice), "ETH");

    deployment.config = {
      landUnitPrice: landUnitPrice.toString(),
      houseUnitPrice: houseUnitPrice.toString()
    };

    // 8. 配置 FundPool
    console.log("\n⚙️  步驟 8: 配置 FundPool...");
    
    // 設定 Treasury（暫時為部署者）
    const tx4 = await fundPool.setTreasury(deployer.address);
    await tx4.wait();
    console.log("✅ Treasury 設定為:", deployer.address);

    // 設定 KYC Verifier
    const tx5 = await fundPool.setKYCVerifier(kycVerifierAddress);
    await tx5.wait();
    console.log("✅ KYC Verifier 已設定");

    // 9. 總結
    console.log("\n" + "=".repeat(70));
    console.log("🎉 部署完成！");
    console.log("=".repeat(70));
    
    console.log("\n📋 合約地址摘要：");
    console.log("   AssetRegistry721:", registryAddress);
    console.log("   VaultFactory:    ", factoryAddress);
    console.log("   FundPool:        ", fundPoolAddress);
    console.log("   RevenueManager:  ", revenueManagerAddress);
    console.log("   KYCVerifier:     ", kycVerifierAddress);

    console.log("\n⚙️  配置參數：");
    console.log("   LAND 單位價格: ", ethers.formatEther(landUnitPrice), "ETH");
    console.log("   HOUSE 單位價格:", ethers.formatEther(houseUnitPrice), "ETH");

    console.log("\n💡 下一步：");
    console.log("   1. 鑄造資產 NFT (LAND 或 HOUSE)");
    console.log("   2. 碎片化資產");
    console.log("   3. 配置 FundPool 價格和接受的代幣");
    console.log("   4. 設定 KYC 狀態");
    console.log();

    // 10. 保存部署資訊
    const deploymentsDir = path.join(__dirname, "../../deployments");
    if (!fs.existsSync(deploymentsDir)) {
      fs.mkdirSync(deploymentsDir, { recursive: true });
    }

    const filename = `v2-${network.name}-${Date.now()}.json`;
    const filepath = path.join(deploymentsDir, filename);
    fs.writeFileSync(filepath, JSON.stringify(deployment, null, 2));
    console.log("💾 部署資訊已保存:", filename);
    console.log();

  } catch (error: any) {
    console.error("\n❌ 部署失敗:", error.message);
    throw error;
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

