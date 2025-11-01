import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

async function main() {
    console.log("🚀 開始部署完整的 RWA 平台到 Arbitrum Sepolia...\n");

    const [deployer] = await ethers.getSigners();
    const network = await ethers.provider.getNetwork();
    
    console.log("📋 部署資訊:");
    console.log("- 網絡:", network.name);
    console.log("- Chain ID:", network.chainId);
    console.log("- 部署者地址:", deployer.address);
    console.log("- 部署者餘額:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH\n");

    const deploymentData: any = {
        network: network.name,
        chainId: network.chainId.toString(),
        deployer: deployer.address,
        timestamp: new Date().toISOString(),
        contracts: {}
    };

    // ========================================
    // 1. 部署 SPOD 代幣
    // ========================================
    console.log("1️⃣ 部署 SPOD 代幣...");
    const SPOD = await ethers.getContractFactory("SPOD");
    const initialSupply = ethers.parseEther("2000000"); // 2M SPOD
    const spod = await SPOD.deploy(initialSupply, deployer.address, deployer.address);
    await spod.waitForDeployment();
    const spodAddress = await spod.getAddress();
    console.log("✅ SPOD 已部署:", spodAddress);
    console.log("   初始供應量:", ethers.formatEther(initialSupply), "SPOD\n");
    deploymentData.contracts.SPOD = spodAddress;

    // ========================================
    // 2. 部署 BasicKYCGate
    // ========================================
    console.log("2️⃣ 部署 BasicKYCGate...");
    const BasicKYCGate = await ethers.getContractFactory("BasicKYCGate");
    const kycGate = await BasicKYCGate.deploy(deployer.address, deployer.address);
    await kycGate.waitForDeployment();
    const kycGateAddress = await kycGate.getAddress();
    console.log("✅ BasicKYCGate 已部署:", kycGateAddress, "\n");
    deploymentData.contracts.BasicKYCGate = kycGateAddress;

    // ========================================
    // 3. 部署 AssetRegistry721
    // ========================================
    console.log("3️⃣ 部署 AssetRegistry721...");
    const AssetRegistry721 = await ethers.getContractFactory("AssetRegistry721");
    const registry = await AssetRegistry721.deploy();
    await registry.waitForDeployment();
    const registryAddress = await registry.getAddress();
    console.log("✅ AssetRegistry721 已部署:", registryAddress, "\n");
    deploymentData.contracts.AssetRegistry721 = registryAddress;

    // ========================================
    // 4. 部署 VaultFactory
    // ========================================
    console.log("4️⃣ 部署 VaultFactory...");
    const VaultFactory = await ethers.getContractFactory("VaultFactory");
    const factory = await VaultFactory.deploy(registryAddress);
    await factory.waitForDeployment();
    const factoryAddress = await factory.getAddress();
    console.log("✅ VaultFactory 已部署:", factoryAddress, "\n");
    deploymentData.contracts.VaultFactory = factoryAddress;

    // ========================================
    // 5. 部署 RevenueSplitter
    // ========================================
    console.log("5️⃣ 部署 RevenueSplitter...");
    const RevenueSplitter = await ethers.getContractFactory("RevenueSplitter");
    const splitter = await RevenueSplitter.deploy();
    await splitter.waitForDeployment();
    const splitterAddress = await splitter.getAddress();
    console.log("✅ RevenueSplitter 已部署:", splitterAddress, "\n");
    deploymentData.contracts.RevenueSplitter = splitterAddress;

    // ========================================
    // 6. 部署 Treasury
    // ========================================
    console.log("6️⃣ 部署 Treasury...");
    const Treasury = await ethers.getContractFactory("Treasury");
    const treasury = await Treasury.deploy(deployer.address, deployer.address);
    await treasury.waitForDeployment();
    const treasuryAddress = await treasury.getAddress();
    console.log("✅ Treasury 已部署:", treasuryAddress, "\n");
    deploymentData.contracts.Treasury = treasuryAddress;

    // ========================================
    // 7. 部署 FundraisingSale
    // ========================================
    console.log("7️⃣ 部署 FundraisingSale...");
    const FundraisingSale = await ethers.getContractFactory("FundraisingSale");
    const sale = await FundraisingSale.deploy(spodAddress, treasuryAddress, deployer.address);
    await sale.waitForDeployment();
    const saleAddress = await sale.getAddress();
    console.log("✅ FundraisingSale 已部署:", saleAddress);
    
    // 設置 SPOD 價格
    const spodPrice = ethers.parseEther("0.001"); // 0.001 ETH per SPOD
    await (await sale.updatePrice(spodPrice)).wait();
    console.log("   SPOD 價格設置為:", ethers.formatEther(spodPrice), "ETH\n");
    
    deploymentData.contracts.FundraisingSale = saleAddress;

    // ========================================
    // 8. 配置合約權限和關係
    // ========================================
    console.log("8️⃣ 配置合約權限和關係...");

    // 設置 VaultFactory 到 Registry
    console.log("   設置 VaultFactory 到 Registry...");
    await (await registry.setVaultFactory(factoryAddress)).wait();

    // 授予 RevenueSplitter 權限
    const DEPOSITOR_ROLE = await splitter.DEPOSITOR_ROLE();
    console.log("   授予 DEPOSITOR_ROLE 給部署者...");
    await (await splitter.grantRole(DEPOSITOR_ROLE, deployer.address)).wait();

    // 授予 SPOD 給 FundraisingSale
    console.log("   授予 SPOD 代幣給 FundraisingSale...");
    const saleSupply = ethers.parseEther("1000000"); // 1M SPOD for sale
    await (await spod.transfer(saleAddress, saleSupply)).wait();
    console.log("   轉移了", ethers.formatEther(saleSupply), "SPOD 給 FundraisingSale");

    console.log("✅ 權限配置完成\n");

    // ========================================
    // 9. 創建收益池
    // ========================================
    console.log("9️⃣ 創建收益池...");

    // ETH 收益池
    console.log("   創建 ETH 收益池...");
    const ethPoolId = await splitter.createPool.staticCall(1, ethers.ZeroAddress);
    await (await splitter.createPool(1, ethers.ZeroAddress)).wait();
    console.log("   ✅ ETH Pool ID:", ethPoolId);

    // SPOD 收益池
    console.log("   創建 SPOD 收益池...");
    const spodPoolId = await splitter.createPool.staticCall(2, spodAddress);
    await (await splitter.createPool(2, spodAddress)).wait();
    console.log("   ✅ SPOD Pool ID:", spodPoolId);

    deploymentData.revenuePools = {
        eth: {
            projectId: 1,
            poolId: ethPoolId,
            rewardToken: ethers.ZeroAddress
        },
        spod: {
            projectId: 2,
            poolId: spodPoolId,
            rewardToken: spodAddress
        }
    };

    console.log("✅ 收益池創建完成\n");

    // ========================================
    // 10. 授予測試投資者 KYC
    // ========================================
    console.log("🔟 授予測試投資者 KYC...");
    const testInvestors = [
        "0x43Cd10Fa65b6eDC4E0cAB4847CF181BD110E01a9",
        "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
        "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC"
    ];
    
    const kycDuration = 365 * 24 * 60 * 60; // 1 year
    for (const investor of testInvestors) {
        console.log(`   授予 KYC: ${investor}`);
        await (await kycGate.grantKYC(investor, kycDuration)).wait();
    }
    console.log("✅ KYC 授予完成\n");

    // ========================================
    // 11. 保存部署數據
    // ========================================
    const deploymentsDir = path.join(__dirname, "..", "..", "deployments");
    if (!fs.existsSync(deploymentsDir)) {
        fs.mkdirSync(deploymentsDir, { recursive: true });
    }

    const filename = `complete-platform-${network.name}-${Date.now()}.json`;
    const filepath = path.join(deploymentsDir, filename);
    fs.writeFileSync(filepath, JSON.stringify(deploymentData, null, 2));

    console.log("📄 部署數據已保存到:", filename);

    // ========================================
    // 12. 顯示摘要
    // ========================================
    console.log("\n" + "=".repeat(60));
    console.log("🎉 完整平台部署成功！");
    console.log("=".repeat(60));
    console.log("\n📋 合約地址摘要:");
    console.log("- SPOD:              ", spodAddress);
    console.log("- BasicKYCGate:      ", kycGateAddress);
    console.log("- AssetRegistry721:  ", registryAddress);
    console.log("- VaultFactory:      ", factoryAddress);
    console.log("- RevenueSplitter:   ", splitterAddress);
    console.log("- Treasury:          ", treasuryAddress);
    console.log("- FundraisingSale:   ", saleAddress);
    
    console.log("\n📊 收益池:");
    console.log("- ETH Pool ID:       ", ethPoolId);
    console.log("- SPOD Pool ID:      ", spodPoolId);

    console.log("\n🔗 區塊鏈瀏覽器:");
    console.log("https://sepolia.arbiscan.io/address/" + spodAddress);
    
    console.log("\n💡 下一步:");
    console.log("1. 更新前端配置文件 (frontend/config.js)");
    console.log("2. 使用管理者平台鑄造 NFT");
    console.log("3. 測試完整流程");
    
    console.log("\n" + "=".repeat(60) + "\n");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });

