# 📚 合約 API 文檔

智能合約完整 API 參考。

---

## 📋 目錄

- [AssetNFT](#assetnft)
- [FractionVault](#fractionvault)
- [FractionToken](#fractiontoken)
- [事件](#-事件)
- [錯誤處理](#-錯誤處理)
- [使用示例](#-使用示例)

---

## AssetNFT

代表真實世界資產的 ERC-721 NFT 合約。

### 繼承

```solidity
contract AssetNFT is ERC721, ERC721URIStorage, Ownable
```

### 狀態變數

```solidity
uint256 private _nextTokenId;
```

---

### 函數

#### constructor

```solidity
constructor() ERC721("Real World Asset", "RWA") Ownable(msg.sender)
```

初始化 NFT 合約。

**參數**: 無

---

#### mint

```solidity
function mint(address to, string memory uri) 
    public 
    onlyOwner 
    returns (uint256)
```

鑄造新的資產 NFT。

**參數**:
- `to` (address): 接收者地址
- `uri` (string): 資產元數據 URI（IPFS 或其他）

**返回**:
- `tokenId` (uint256): 鑄造的 NFT ID

**限制**:
- 僅合約擁有者可調用

**事件**:
- `AssetMinted(tokenId, owner, tokenURI)`
- `Transfer(address(0), to, tokenId)` (ERC721)

**示例**:
```javascript
const tx = await assetNFT.mint(
  ownerAddress, 
  "ipfs://QmXxx.../metadata.json"
);
const receipt = await tx.wait();
```

---

#### batchMint

```solidity
function batchMint(address to, string[] memory uris) 
    public 
    onlyOwner 
    returns (uint256[] memory)
```

批量鑄造多個 NFT。

**參數**:
- `to` (address): 接收者地址
- `uris` (string[]): 元數據 URI 陣列

**返回**:
- `tokenIds` (uint256[]): 鑄造的 NFT ID 陣列

**限制**:
- 僅合約擁有者可調用

**示例**:
```javascript
const tokenIds = await assetNFT.batchMint(ownerAddress, [
  "ipfs://QmAaa.../asset1.json",
  "ipfs://QmBbb.../asset2.json"
]);
```

---

#### getNextTokenId

```solidity
function getNextTokenId() public view returns (uint256)
```

獲取下一個將被鑄造的 Token ID。

**返回**:
- `nextTokenId` (uint256): 下一個 Token ID

**示例**:
```javascript
const nextId = await assetNFT.getNextTokenId();
console.log("下一個 Token ID:", nextId);
```

---

#### tokenURI

```solidity
function tokenURI(uint256 tokenId) 
    public 
    view 
    override(ERC721, ERC721URIStorage) 
    returns (string memory)
```

獲取 NFT 的元數據 URI。

**參數**:
- `tokenId` (uint256): NFT Token ID

**返回**:
- `uri` (string): 元數據 URI

**示例**:
```javascript
const uri = await assetNFT.tokenURI(0);
console.log("Token URI:", uri);
```

---

## FractionVault

管理 NFT 碎片化和贖回的金庫合約。

### 繼承

```solidity
contract FractionVault is IERC721Receiver, Ownable, ReentrancyGuard
```

### 結構體

#### FractionInfo

```solidity
struct FractionInfo {
    address nftContract;      // NFT 合約地址
    uint256 nftTokenId;       // NFT Token ID
    address fractionToken;    // 碎片代幣地址
    uint256 totalSupply;      // 總供應量
    address originalOwner;    // 原始擁有者
    bool isActive;            // 是否活躍
    uint256 createdAt;        // 創建時間
}
```

### 狀態變數

```solidity
mapping(uint256 => FractionInfo) public fractions;
uint256 private _nextFractionId;
mapping(address => mapping(uint256 => uint256)) public nftToFractionId;
```

---

### 函數

#### fractionalize

```solidity
function fractionalize(
    address nftContract,
    uint256 nftTokenId,
    string memory name,
    string memory symbol,
    uint256 totalSupply
) external nonReentrant returns (uint256 fractionId, address fractionToken)
```

碎片化 NFT 為 ERC-20 代幣。

**參數**:
- `nftContract` (address): NFT 合約地址
- `nftTokenId` (uint256): NFT Token ID
- `name` (string): 碎片代幣名稱
- `symbol` (string): 碎片代幣符號
- `totalSupply` (uint256): 碎片代幣總供應量

**返回**:
- `fractionId` (uint256): 碎片化 ID
- `fractionToken` (address): 碎片代幣合約地址

**要求**:
- 調用者必須是 NFT 擁有者
- NFT 必須已授權給 Vault
- NFT 尚未被碎片化
- `totalSupply` > 0

**事件**:
- `NFTFractionalized(fractionId, nftContract, nftTokenId, fractionToken, totalSupply, owner)`

**示例**:
```javascript
// 1. 授權
await assetNFT.approve(vaultAddress, tokenId);

// 2. 碎片化
const tx = await fractionVault.fractionalize(
  assetNFTAddress,
  tokenId,
  "Fractional Asset Token",
  "FAT",
  ethers.parseEther("1000000") // 100萬份
);

const receipt = await tx.wait();
```

---

#### redeem

```solidity
function redeem(uint256 fractionId) external nonReentrant
```

贖回 NFT（需要擁有所有碎片代幣）。

**參數**:
- `fractionId` (uint256): 碎片化 ID

**要求**:
- 碎片化必須活躍
- 調用者必須擁有所有碎片代幣
- 碎片代幣必須已授權給 Vault

**事件**:
- `NFTRedeemed(fractionId, redeemer, nftContract, nftTokenId)`

**示例**:
```javascript
const info = await fractionVault.getFractionInfo(fractionId);
const fractionToken = await ethers.getContractAt("FractionToken", info.fractionToken);

// 1. 授權碎片代幣
await fractionToken.approve(vaultAddress, info.totalSupply);

// 2. 贖回 NFT
await fractionVault.redeem(fractionId);
```

---

#### getFractionInfo

```solidity
function getFractionInfo(uint256 fractionId) 
    external 
    view 
    returns (FractionInfo memory)
```

獲取碎片化資訊。

**參數**:
- `fractionId` (uint256): 碎片化 ID

**返回**:
- `info` (FractionInfo): 碎片化資訊結構體

**示例**:
```javascript
const info = await fractionVault.getFractionInfo(0);
console.log("NFT 合約:", info.nftContract);
console.log("Token ID:", info.nftTokenId);
console.log("碎片代幣:", info.fractionToken);
console.log("總供應量:", info.totalSupply);
console.log("原始擁有者:", info.originalOwner);
console.log("是否活躍:", info.isActive);
```

---

#### getFractionIdByNFT

```solidity
function getFractionIdByNFT(address nftContract, uint256 nftTokenId) 
    external 
    view 
    returns (uint256)
```

根據 NFT 查詢碎片化 ID。

**參數**:
- `nftContract` (address): NFT 合約地址
- `nftTokenId` (uint256): NFT Token ID

**返回**:
- `fractionId` (uint256): 碎片化 ID（如果未碎片化則為 0）

**示例**:
```javascript
const fractionId = await fractionVault.getFractionIdByNFT(
  assetNFTAddress,
  tokenId
);
```

---

#### getNextFractionId

```solidity
function getNextFractionId() external view returns (uint256)
```

獲取下一個碎片化 ID。

**返回**:
- `nextFractionId` (uint256): 下一個碎片化 ID

**示例**:
```javascript
const nextId = await fractionVault.getNextFractionId();
```

---

## FractionToken

代表 NFT 碎片份額的 ERC-20 代幣合約。

### 繼承

```solidity
contract FractionToken is ERC20, Ownable
```

### 狀態變數

```solidity
address public nftContract;    // 關聯的 NFT 合約
uint256 public nftTokenId;     // 關聯的 NFT Token ID
address public vault;          // 金庫地址
```

---

### 函數

#### constructor

```solidity
constructor(
    string memory name_,
    string memory symbol_,
    address nftContract_,
    uint256 nftTokenId_,
    address vault_,
    uint256 initialSupply_
) ERC20(name_, symbol_) Ownable(msg.sender)
```

初始化碎片代幣合約。

**參數**:
- `name_` (string): 代幣名稱
- `symbol_` (string): 代幣符號
- `nftContract_` (address): NFT 合約地址
- `nftTokenId_` (uint256): NFT Token ID
- `vault_` (address): 金庫地址
- `initialSupply_` (uint256): 初始供應量

**注意**: 通常由 FractionVault 自動調用，不需要手動部署。

---

#### mint

```solidity
function mint(address to, uint256 amount) external onlyOwner
```

鑄造新的碎片代幣。

**參數**:
- `to` (address): 接收者地址
- `amount` (uint256): 鑄造數量

**限制**:
- 僅合約擁有者可調用（通常是 Vault）

**事件**:
- `TokensIssued(to, amount)`

---

#### burn

```solidity
function burn(address from, uint256 amount) external onlyOwner
```

銷毀碎片代幣。

**參數**:
- `from` (address): 銷毀來源地址
- `amount` (uint256): 銷毀數量

**限制**:
- 僅合約擁有者可調用（通常是 Vault）

**事件**:
- `TokensBurned(from, amount)`

---

#### getUnderlyingNFT

```solidity
function getUnderlyingNFT() external view returns (address nft, uint256 tokenId)
```

獲取底層 NFT 資訊。

**返回**:
- `nft` (address): NFT 合約地址
- `tokenId` (uint256): NFT Token ID

**示例**:
```javascript
const [nftAddress, tokenId] = await fractionToken.getUnderlyingNFT();
console.log("NFT 合約:", nftAddress);
console.log("Token ID:", tokenId);
```

---

## 📡 事件

### AssetNFT 事件

#### AssetMinted

```solidity
event AssetMinted(
    uint256 indexed tokenId,
    address indexed owner,
    string tokenURI
);
```

當新資產 NFT 鑄造時觸發。

---

### FractionVault 事件

#### NFTFractionalized

```solidity
event NFTFractionalized(
    uint256 indexed fractionId,
    address indexed nftContract,
    uint256 indexed nftTokenId,
    address fractionToken,
    uint256 totalSupply,
    address owner
);
```

當 NFT 被碎片化時觸發。

---

#### NFTRedeemed

```solidity
event NFTRedeemed(
    uint256 indexed fractionId,
    address indexed redeemer,
    address indexed nftContract,
    uint256 nftTokenId
);
```

當 NFT 被贖回時觸發。

---

### FractionToken 事件

#### TokensIssued

```solidity
event TokensIssued(address indexed to, uint256 amount);
```

當代幣被鑄造時觸發。

---

#### TokensBurned

```solidity
event TokensBurned(address indexed from, uint256 amount);
```

當代幣被銷毀時觸發。

---

## ⚠️ 錯誤處理

### 常見錯誤

#### OwnableUnauthorizedAccount

```solidity
error OwnableUnauthorizedAccount(address account);
```

當非擁有者嘗試調用 onlyOwner 函數時。

**解決方案**: 確保使用合約擁有者帳戶調用。

---

#### ERC721InvalidTokenId

```solidity
error ERC721InvalidTokenId(uint256 tokenId);
```

當查詢不存在的 Token ID 時。

**解決方案**: 確認 Token ID 已被鑄造。

---

#### ReentrancyGuardReentrantCall

```solidity
error ReentrancyGuardReentrantCall();
```

當檢測到重入攻擊時。

**解決方案**: 這是安全機制，通常不應該觸發。

---

## 💡 使用示例

### 完整流程示例

```javascript
const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  
  // 1. 部署 AssetNFT
  const AssetNFT = await ethers.getContractFactory("AssetNFT");
  const assetNFT = await AssetNFT.deploy();
  await assetNFT.waitForDeployment();
  
  // 2. 部署 FractionVault
  const FractionVault = await ethers.getContractFactory("FractionVault");
  const vault = await FractionVault.deploy();
  await vault.waitForDeployment();
  
  // 3. 鑄造 NFT
  const mintTx = await assetNFT.mint(
    deployer.address,
    "ipfs://QmXxx.../metadata.json"
  );
  await mintTx.wait();
  
  // 4. 授權 Vault
  await assetNFT.approve(await vault.getAddress(), 0);
  
  // 5. 碎片化 NFT
  const fractionTx = await vault.fractionalize(
    await assetNFT.getAddress(),
    0,
    "Fractional Asset",
    "FA",
    ethers.parseEther("1000000")
  );
  const receipt = await fractionTx.wait();
  
  // 6. 獲取碎片代幣地址
  const event = receipt.logs
    .map(log => vault.interface.parseLog(log))
    .find(e => e.name === "NFTFractionalized");
  
  const fractionTokenAddress = event.args.fractionToken;
  
  // 7. 與碎片代幣互動
  const fractionToken = await ethers.getContractAt(
    "FractionToken",
    fractionTokenAddress
  );
  
  const balance = await fractionToken.balanceOf(deployer.address);
  console.log("碎片餘額:", ethers.formatEther(balance));
  
  // 8. 轉移碎片
  await fractionToken.transfer(
    "0xRecipientAddress",
    ethers.parseEther("1000")
  );
  
  // 9. 贖回 NFT（需要所有碎片）
  await fractionToken.approve(
    await vault.getAddress(),
    await fractionToken.totalSupply()
  );
  await vault.redeem(0);
}

main();
```

---

[⬆ 返回主文檔](../README.md)

