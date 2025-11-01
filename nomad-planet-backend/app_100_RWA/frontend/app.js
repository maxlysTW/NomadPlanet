// RWA 碎片化平台 - 前端應用

// 等待 ethers.js 加載
window.addEventListener('load', () => {
    if (typeof ethers === 'undefined') {
        console.error('ethers.js 未加載');
        log('❌ ethers.js 未加載，請重新整理頁面');
    }
});

let provider;
let signer;
let assetNftContract;
let vaultContract;
let userAddress;

// 合約 ABI (簡化版)
const ASSET_NFT_ABI = [
    "function mint(address to, string memory uri) public returns (uint256)",
    "function ownerOf(uint256 tokenId) public view returns (address)",
    "function tokenURI(uint256 tokenId) public view returns (string)",
    "function getNextTokenId() public view returns (uint256)",
    "function balanceOf(address owner) public view returns (uint256)",
    "function approve(address to, uint256 tokenId) public",
    "event AssetMinted(uint256 indexed tokenId, address indexed owner, string tokenURI)"
];

const VAULT_ABI = [
    "function fractionalize(address nftContract, uint256 nftTokenId, string memory name, string memory symbol, uint256 totalSupply) external returns (uint256 fractionId, address fractionToken)",
    "function getFractionInfo(uint256 fractionId) external view returns (tuple(address nftContract, uint256 nftTokenId, address fractionToken, uint256 totalSupply, address originalOwner, bool isActive, uint256 createdAt))",
    "function getNextFractionId() external view returns (uint256)",
    "event NFTFractionalized(uint256 indexed fractionId, address indexed nftContract, uint256 indexed nftTokenId, address fractionToken, uint256 totalSupply, address owner)"
];

const FRACTION_TOKEN_ABI = [
    "function name() public view returns (string)",
    "function symbol() public view returns (string)",
    "function balanceOf(address account) public view returns (uint256)",
    "function totalSupply() public view returns (uint256)"
];

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    loadConfig();
    setupEventListeners();
    log('✅ 介面已載入，請先連接錢包');
});

// 事件監聽器設置
function setupEventListeners() {
    document.getElementById('connectWallet').addEventListener('click', connectWallet);
    document.getElementById('saveConfig').addEventListener('click', saveConfig);
    document.getElementById('mintNft').addEventListener('click', mintNft);
    document.getElementById('loadMyNfts').addEventListener('click', loadMyNfts);
    document.getElementById('fractionalizeNft').addEventListener('click', fractionalizeNft);
    document.getElementById('queryFraction').addEventListener('click', queryFraction);
    document.getElementById('refreshStats').addEventListener('click', refreshStats);
    document.getElementById('clearLog').addEventListener('click', () => {
        document.getElementById('eventLog').innerHTML = '<p>> 日誌已清空</p>';
    });
}

// 連接錢包
async function connectWallet() {
    try {
        if (typeof window.ethereum === 'undefined') {
            alert('請先安裝 MetaMask！\n\n訪問：https://metamask.io/');
            log('❌ 未檢測到 MetaMask');
            return;
        }

        log('🔄 正在連接 MetaMask...');
        
        // 請求帳戶訪問
        const accounts = await window.ethereum.request({ 
            method: 'eth_requestAccounts' 
        });
        
        userAddress = accounts[0];
        
        // 設置 ethers.js
        provider = new ethers.providers.Web3Provider(window.ethereum);
        signer = provider.getSigner();
        
        // 獲取網路資訊
        const network = await provider.getNetwork();
        const balance = await provider.getBalance(userAddress);

        // 依 chainId 查 MULTICHAIN_CONFIG 的 name
        let customNetworkName = null;
        for (const key in window.MULTICHAIN_CONFIG) {
            if (window.MULTICHAIN_CONFIG[key].chainId == network.chainId) {
                customNetworkName = window.MULTICHAIN_CONFIG[key].name;
                break;
            }
        }
        const displayName = customNetworkName ? customNetworkName : network.name;

        // 更新 UI
        document.getElementById('walletInfo').style.display = 'block';
        document.getElementById('userAddress').textContent = userAddress;
        document.getElementById('network').textContent = `${displayName} (Chain ID: ${network.chainId})`;
        document.getElementById('balance').textContent = ethers.utils.formatEther(balance);

        document.getElementById('connectWallet').textContent = '✅ 已連接';
        document.getElementById('connectWallet').disabled = true;

        log(`✅ 錢包已連接：${userAddress.substring(0, 6)}...${userAddress.substring(38)}`);
        log(`📍 網路：${displayName} (Chain ID: ${network.chainId})`);

        // 如果有保存的合約地址，自動初始化
        initializeContracts();
        
    } catch (error) {
        console.error(error);
        log(`❌ 連接失敗：${error.message}`);
        showStatus('walletStatus', error.message, 'error');
    }
}

// 保存配置
function saveConfig() {
    const assetNftAddress = document.getElementById('assetNftAddress').value.trim();
    const vaultAddress = document.getElementById('vaultAddress').value.trim();
    
    if (!assetNftAddress || !vaultAddress) {
        showStatus('configStatus', '請輸入兩個合約地址', 'error');
        return;
    }
    
    if (!ethers.utils.isAddress(assetNftAddress) || !ethers.utils.isAddress(vaultAddress)) {
        showStatus('configStatus', '無效的合約地址', 'error');
        return;
    }
    
    localStorage.setItem('assetNftAddress', assetNftAddress);
    localStorage.setItem('vaultAddress', vaultAddress);
    
    showStatus('configStatus', '✅ 配置已保存', 'success');
    log(`✅ 合約配置已保存`);
    
    initializeContracts();
}

// 載入配置
function loadConfig() {
    const assetNftAddress = localStorage.getItem('assetNftAddress');
    const vaultAddress = localStorage.getItem('vaultAddress');
    
    if (assetNftAddress) {
        document.getElementById('assetNftAddress').value = assetNftAddress;
    }
    if (vaultAddress) {
        document.getElementById('vaultAddress').value = vaultAddress;
    }
}

// 初始化合約
function initializeContracts() {
    const assetNftAddress = localStorage.getItem('assetNftAddress');
    const vaultAddress = localStorage.getItem('vaultAddress');
    
    if (!assetNftAddress || !vaultAddress || !signer) {
        return;
    }
    
    try {
        assetNftContract = new ethers.Contract(assetNftAddress, ASSET_NFT_ABI, signer);
        vaultContract = new ethers.Contract(vaultAddress, VAULT_ABI, signer);
        log('✅ 合約已初始化');
    } catch (error) {
        log(`❌ 合約初始化失敗：${error.message}`);
    }
}

// 鑄造 NFT
async function mintNft() {
    if (!assetNftContract) {
        showStatus('mintStatus', '請先配置合約地址並連接錢包', 'error');
        return;
    }
    
    try {
        const mintTo = document.getElementById('mintTo').value.trim() || userAddress;
        const tokenUri = document.getElementById('tokenUri').value.trim();
        
        if (!tokenUri) {
            showStatus('mintStatus', '請輸入元數據 URI', 'error');
            return;
        }
        
        log(`🔄 正在鑄造 NFT...`);
        showStatus('mintStatus', '⏳ 交易進行中...', 'info');
        
        const tx = await assetNftContract.mint(mintTo, tokenUri);
        log(`📤 交易已發送：${tx.hash}`);
        
        const receipt = await tx.wait();
        log(`✅ NFT 鑄造成功！`);
        
        // 從事件中獲取 Token ID
        const event = receipt.events?.find(e => e.event === 'AssetMinted');
        const tokenId = event?.args?.tokenId?.toString();
        
        showStatus('mintStatus', `✅ NFT 鑄造成功！Token ID: ${tokenId}`, 'success');
        
        // 刷新列表
        setTimeout(() => loadMyNfts(), 1000);
        
    } catch (error) {
        console.error(error);
        log(`❌ 鑄造失敗：${error.message}`);
        showStatus('mintStatus', `❌ ${error.message}`, 'error');
    }
}

// 載入我的 NFT
async function loadMyNfts() {
    if (!assetNftContract || !userAddress) {
        return;
    }
    
    try {
        document.getElementById('nftLoading').classList.add('active');
        log('🔄 正在載入 NFT...');
        
        const balance = await assetNftContract.balanceOf(userAddress);
        const nextTokenId = await assetNftContract.getNextTokenId();
        
        const nftsDiv = document.getElementById('myNfts');
        nftsDiv.innerHTML = '';
        
        let myNftCount = 0;
        
        for (let i = 0; i < nextTokenId.toNumber(); i++) {
            try {
                const owner = await assetNftContract.ownerOf(i);
                if (owner.toLowerCase() === userAddress.toLowerCase()) {
                    myNftCount++;
                    const uri = await assetNftContract.tokenURI(i);
                    
                    const nftCard = document.createElement('div');
                    nftCard.className = 'nft-card';
                    nftCard.innerHTML = `
                        <h4>NFT #${i}</h4>
                        <p><strong>擁有者：</strong> 您</p>
                        <p><strong>URI：</strong> ${uri.substring(0, 30)}...</p>
                    `;
                    nftsDiv.appendChild(nftCard);
                }
            } catch (e) {
                // NFT 可能已被轉移或碎片化
            }
        }
        
        if (myNftCount === 0) {
            nftsDiv.innerHTML = '<p>您還沒有 NFT</p>';
        }
        
        document.getElementById('myNftCount').textContent = myNftCount;
        log(`✅ 找到 ${myNftCount} 個 NFT`);
        
    } catch (error) {
        console.error(error);
        log(`❌ 載入失敗：${error.message}`);
    } finally {
        document.getElementById('nftLoading').classList.remove('active');
    }
}

// 碎片化 NFT
async function fractionalizeNft() {
    if (!assetNftContract || !vaultContract) {
        showStatus('fractionalizeStatus', '請先配置合約地址並連接錢包', 'error');
        return;
    }
    
    try {
        const tokenId = document.getElementById('tokenId').value;
        const name = document.getElementById('fractionName').value;
        const symbol = document.getElementById('fractionSymbol').value;
        const supply = document.getElementById('totalSupply').value;
        
        if (!tokenId || !name || !symbol || !supply) {
            showStatus('fractionalizeStatus', '請填寫所有欄位', 'error');
            return;
        }
        
        log(`🔄 步驟 1/3: 授權 NFT...`);
        showStatus('fractionalizeStatus', '⏳ 步驟 1/3: 授權中...', 'info');
        
        const vaultAddress = localStorage.getItem('vaultAddress');
        const approveTx = await assetNftContract.approve(vaultAddress, tokenId);
        await approveTx.wait();
        
        log(`✅ 授權成功`);
        log(`🔄 步驟 2/3: 執行碎片化...`);
        showStatus('fractionalizeStatus', '⏳ 步驟 2/3: 碎片化中...', 'info');
        
        const totalSupply = ethers.utils.parseEther(supply);
        const assetNftAddress = localStorage.getItem('assetNftAddress');
        
        const tx = await vaultContract.fractionalize(
            assetNftAddress,
            tokenId,
            name,
            symbol,
            totalSupply
        );
        
        log(`📤 交易已發送：${tx.hash}`);
        showStatus('fractionalizeStatus', '⏳ 步驟 3/3: 等待確認...', 'info');
        
        const receipt = await tx.wait();
        
        // 從事件中獲取資訊
        const event = receipt.events?.find(e => e.event === 'NFTFractionalized');
        const fractionId = event?.args?.fractionId?.toString();
        const fractionToken = event?.args?.fractionToken;
        
        log(`✅ 碎片化成功！`);
        log(`   碎片化 ID: ${fractionId}`);
        log(`   碎片代幣: ${fractionToken}`);
        
        showStatus('fractionalizeStatus', 
            `✅ 碎片化成功！\n碎片化 ID: ${fractionId}\n碎片代幣地址: ${fractionToken}`, 
            'success'
        );
        
        // 刷新列表
        setTimeout(() => {
            loadMyNfts();
            refreshStats();
        }, 1000);
        
    } catch (error) {
        console.error(error);
        log(`❌ 碎片化失敗：${error.message}`);
        showStatus('fractionalizeStatus', `❌ ${error.message}`, 'error');
    }
}

// 查詢碎片化資訊
async function queryFraction() {
    if (!vaultContract) {
        showStatus('queryStatus', '請先配置合約地址並連接錢包', 'error');
        return;
    }
    
    try {
        const fractionId = document.getElementById('fractionIdQuery').value;
        
        if (fractionId === '') {
            showStatus('queryStatus', '請輸入碎片化 ID', 'error');
            return;
        }
        
        log(`🔄 查詢碎片化 ID ${fractionId}...`);
        
        const info = await vaultContract.getFractionInfo(fractionId);
        
        const fractionTokenContract = new ethers.Contract(
            info.fractionToken,
            FRACTION_TOKEN_ABI,
            provider
        );
        
        const tokenName = await fractionTokenContract.name();
        const tokenSymbol = await fractionTokenContract.symbol();
        let userBalance = '0';
        
        if (userAddress) {
            const balance = await fractionTokenContract.balanceOf(userAddress);
            userBalance = ethers.utils.formatEther(balance);
        }
        
        const infoDiv = document.getElementById('fractionInfo');
        infoDiv.innerHTML = `
            <div style="background: #f8f9ff; padding: 15px; border-radius: 8px;">
                <p><strong>NFT 合約：</strong> ${info.nftContract}</p>
                <p><strong>NFT Token ID：</strong> ${info.nftTokenId.toString()}</p>
                <p><strong>碎片代幣：</strong> ${info.fractionToken}</p>
                <p><strong>代幣名稱：</strong> ${tokenName}</p>
                <p><strong>代幣符號：</strong> ${tokenSymbol}</p>
                <p><strong>總供應量：</strong> ${ethers.utils.formatEther(info.totalSupply)}</p>
                <p><strong>原始擁有者：</strong> ${info.originalOwner}</p>
                <p><strong>狀態：</strong> ${info.isActive ? '✅ 活躍' : '❌ 已贖回'}</p>
                <p><strong>您的餘額：</strong> ${userBalance}</p>
            </div>
        `;
        
        log(`✅ 查詢成功`);
        showStatus('queryStatus', '✅ 查詢成功', 'success');
        
    } catch (error) {
        console.error(error);
        log(`❌ 查詢失敗：${error.message}`);
        showStatus('queryStatus', `❌ ${error.message}`, 'error');
    }
}

// 刷新統計
async function refreshStats() {
    if (!assetNftContract || !vaultContract) {
        return;
    }
    
    try {
        log('🔄 刷新統計資訊...');
        
        const nextTokenId = await assetNftContract.getNextTokenId();
        const nextFractionId = await vaultContract.getNextFractionId();
        
        document.getElementById('totalNfts').textContent = nextTokenId.toString();
        document.getElementById('totalFractions').textContent = nextFractionId.toString();
        
        if (userAddress) {
            await loadMyNfts();
        }
        
        log('✅ 統計已更新');
        
    } catch (error) {
        console.error(error);
        log(`❌ 更新失敗：${error.message}`);
    }
}

// 顯示狀態訊息
function showStatus(elementId, message, type) {
    const element = document.getElementById(elementId);
    element.className = `status ${type}`;
    element.textContent = message;
    element.style.display = 'block';
    
    if (type === 'success') {
        setTimeout(() => {
            element.style.display = 'none';
        }, 5000);
    }
}

// 日誌
function log(message) {
    const logDiv = document.getElementById('eventLog');
    const timestamp = new Date().toLocaleTimeString('zh-TW');
    const logEntry = document.createElement('p');
    logEntry.textContent = `[${timestamp}] ${message}`;
    logDiv.appendChild(logEntry);
    logDiv.scrollTop = logDiv.scrollHeight;
}

// 監聽帳戶變更
if (typeof window.ethereum !== 'undefined') {
    window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length === 0) {
            log('⚠️  錢包已斷開連接');
            location.reload();
        } else {
            log('🔄 帳戶已變更，重新載入...');
            location.reload();
        }
    });
    
    window.ethereum.on('chainChanged', () => {
        log('🔄 網路已變更，重新載入...');
        location.reload();
    });
}

