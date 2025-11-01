import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

/**
 * 鑄造資產並碎片化演示
 */
async function main() {
  console.log("\n" + "=".repeat(70));
  console.log("🎨 鑄造資產並碎片化");
  console.log("=".repeat(70) + "\n");

  // 讀取最新部署資訊
  const deploymentsDir = path.join(__dirname, "../../deployments");
  const files = fs.readdirSync(deploymentsDir).filter(f => f.startsWith("v2-"));
  
  if (files.length === 0) {
    console.error("❌ 找不到部署資訊，請先運行 01_deploy_v2_system.ts");
    process.exit(1);
  }

  const latestFile = files.sort().reverse()[0];
  const deployment = JSON.parse(
    fs.readFileSync(path.join(deploymentsDir, latestFile), "utf-8")
  );

  console.log("📂 使用部署:", latestFile);
  console.log();

  const [signer] = await ethers.getSigners();
  console.log("📍 操作者:", signer.address);
  console.log();

  // 連接合約
  const registry = await ethers.getContractAt(
    "AssetRegistry721",
    deployment.contracts.AssetRegistry721
  );
  
  const factory = await ethers.getContractAt(
    "VaultFactory",
    deployment.contracts.VaultFactory
  );

  // === 示例 1: 鑄造並碎片化 LAND ===
  console.log("🏞️  示例 1: 鑄造並碎片化 LAND");
  console.log("-".repeat(70));

  const landURI = "ipfs://QmLandExample/metadata.json";
  const landCost = ethers.parseEther("1.0"); // 1 ETH
  const landType = await registry.ASSET_TYPE_LAND();

  console.log("   鑄造 LAND NFT...");
  console.log("   成本:", ethers.formatEther(landCost), "ETH");
  
  const mintTx1 = await registry.mintAsset(
    signer.address,
    landURI,
    landType,
    landCost
  );
  const receipt1 = await mintTx1.wait();
  
  // 獲取 Token ID
  const mintEvent1 = receipt1.logs
    .map((log: any) => {
      try {
        return registry.interface.parseLog(log);
      } catch {
        return null;
      }
    })
    .find((e: any) => e && e.name === "AssetMinted");

  const landTokenId = mintEvent1.args.tokenId;
  console.log("   ✅ LAND NFT 鑄造成功，Token ID:", landTokenId.toString());

  // 碎片化
  console.log("\n   碎片化 LAND NFT...");
  const fractionalizeTx1 = await factory.fractionalize(landTokenId);
  const receipt2 = await fractionalizeTx1.wait();

  const vaultEvent1 = receipt2.logs
    .map((log: any) => {
      try {
        return factory.interface.parseLog(log);
      } catch {
        return null;
      }
    })
    .find((e: any) => e && e.name === "VaultCreated");

  console.log("   ✅ 碎片化成功！");
  console.log("   Vault:         ", vaultEvent1.args.vault);
  console.log("   FractionToken: ", vaultEvent1.args.fractionToken);
  console.log("   Supply:        ", vaultEvent1.args.supply.toString());

  // === 示例 2: 鑄造並碎片化 HOUSE ===
  console.log("\n🏠 示例 2: 鑄造並碎片化 HOUSE");
  console.log("-".repeat(70));

  const houseURI = "ipfs://QmHouseExample/metadata.json";
  const houseCost = ethers.parseEther("0.5"); // 0.5 ETH
  const houseType = await registry.ASSET_TYPE_HOUSE();

  console.log("   鑄造 HOUSE NFT...");
  console.log("   成本:", ethers.formatEther(houseCost), "ETH");
  
  const mintTx2 = await registry.mintAsset(
    signer.address,
    houseURI,
    houseType,
    houseCost
  );
  const receipt3 = await mintTx2.wait();

  const mintEvent2 = receipt3.logs
    .map((log: any) => {
      try {
        return registry.interface.parseLog(log);
      } catch {
        return null;
      }
    })
    .find((e: any) => e && e.name === "AssetMinted");

  const houseTokenId = mintEvent2.args.tokenId;
  console.log("   ✅ HOUSE NFT 鑄造成功，Token ID:", houseTokenId.toString());

  // 碎片化
  console.log("\n   碎片化 HOUSE NFT...");
  const fractionalizeTx2 = await factory.fractionalize(houseTokenId);
  const receipt4 = await fractionalizeTx2.wait();

  const vaultEvent2 = receipt4.logs
    .map((log: any) => {
      try {
        return factory.interface.parseLog(log);
      } catch {
        return null;
      }
    })
    .find((e: any) => e && e.name === "VaultCreated");

  console.log("   ✅ 碎片化成功！");
  console.log("   Vault:         ", vaultEvent2.args.vault);
  console.log("   FractionToken: ", vaultEvent2.args.fractionToken);
  console.log("   Supply:        ", vaultEvent2.args.supply.toString());

  // 總結
  console.log("\n" + "=".repeat(70));
  console.log("🎉 鑄造與碎片化完成！");
  console.log("=".repeat(70));

  console.log("\n📋 已創建資產：");
  console.log(`   LAND  #${landTokenId}:  ${ethers.formatEther(landCost)} ETH → ${vaultEvent1.args.supply} 份`);
  console.log(`   HOUSE #${houseTokenId}: ${ethers.formatEther(houseCost)} ETH → ${vaultEvent2.args.supply} 份`);

  console.log("\n💡 下一步：");
  console.log("   1. 配置 FundPool 價格");
  console.log("   2. 設定用戶 KYC 狀態");
  console.log("   3. 測試購買流程");
  console.log();

  // 保存資產資訊
  const assetsFile = path.join(deploymentsDir, `assets-${Date.now()}.json`);
  fs.writeFileSync(assetsFile, JSON.stringify({
    network: deployment.network,
    assets: [
      {
        type: "LAND",
        tokenId: landTokenId.toString(),
        vault: vaultEvent1.args.vault,
        fractionToken: vaultEvent1.args.fractionToken,
        supply: vaultEvent1.args.supply.toString(),
        cost: landCost.toString()
      },
      {
        type: "HOUSE",
        tokenId: houseTokenId.toString(),
        vault: vaultEvent2.args.vault,
        fractionToken: vaultEvent2.args.fractionToken,
        supply: vaultEvent2.args.supply.toString(),
        cost: houseCost.toString()
      }
    ]
  }, null, 2));

  console.log("💾 資產資訊已保存");
  console.log();
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

