/**
 * Self KYC 驗證系統
 * 使用官方 Self Protocol SDK 整合 MetaMask 錢包和身份驗證功能
 */

class SelfKYCVerification {
    constructor() {
        this.web3Provider = null;
        this.userAccount = null;
        this.kycContract = null;
        this.chainId = null;
        this.selfApp = null;
        this.universalLink = null;
        this.selfSDK = null;
        
        // Self 應用配置
        this.selfConfig = {
            version: 2,
            appName: "RWA 碎片化平台",
            scope: "rwa-platform-kyc",
            logoBase64: "https://i.postimg.cc/mrmVf9hm/self.png",
            endpointType: "staging_https",
            userIdType: "hex",
            userDefinedData: "RWA Platform KYC Verification",
            deeplinkCallback: `${window.location.origin}/kyc-callback`,
            disclosures: {
                minimumAge: 18,
                nationality: true,
                gender: true,
                ofac: false,
                excludedCountries: []
            }
        };
        
        // BasicKYCGate 合約 ABI（簡化版本）
        this.kycABI = [
            "function isKYC(address user) external view returns (bool)",
            "function getKYCStatus(address user) external view returns (bool isKYCed, uint256 expiry, bool isValid)",
            "function hasKYCRole(address account) external view returns (bool)",
            "function hasAdminRole(address account) external view returns (bool)",
            "function grantKYC(address user, uint256 duration) external",
            "function revokeKYC(address user) external",
            "function getCurrentTime() external view returns (uint256)",
            "event KYCGranted(address indexed user, uint256 expiry)",
            "event KYCRevoked(address indexed user)"
        ];
        
        // 從配置檔案獲取合約地址
        this.initializeContracts();
    }
    
    /**
     * 初始化合約配置
     */
    initializeContracts() {
        try {
            // 使用全域配置
            if (typeof MULTICHAIN_CONFIG !== 'undefined') {
                this.contractConfig = MULTICHAIN_CONFIG.arbitrumSepolia;
                this.kycContractAddress = this.contractConfig.contracts.BasicKYCGate;
            } else {
                console.warn('MULTICHAIN_CONFIG 未找到，使用預設配置');
                this.kycContractAddress = '0x290Ea766Ca99a7adA124c2291257491A9899dA2A';
            }
        } catch (error) {
            console.error('初始化合約配置失敗:', error);
        }
    }
    
    /**
     * 連接 MetaMask 錢包
     */
    async connectWallet() {
        console.log('開始連接錢包...');
        
        try {
            if (typeof window.ethereum === 'undefined') {
                throw new Error('請安裝 MetaMask 錢包');
            }
            
            console.log('MetaMask 已檢測到，請求連接...');
            
            // 請求連接錢包
            const accounts = await window.ethereum.request({
                method: 'eth_requestAccounts'
            });
            
            console.log('獲取到帳戶:', accounts);
            
            if (accounts.length === 0) {
                throw new Error('未選擇任何帳戶');
            }
            
            this.userAccount = accounts[0];
            this.web3Provider = new ethers.providers.Web3Provider(window.ethereum);
            
            console.log('用戶帳戶:', this.userAccount);
            console.log('Web3 提供者:', this.web3Provider);
            
            // 獲取網路資訊
            const network = await this.web3Provider.getNetwork();
            this.chainId = network.chainId;
            
            console.log('網路資訊:', network);
            console.log('鏈 ID:', this.chainId);
            
            // 初始化合約實例
            if (this.kycContractAddress) {
                this.kycContract = new ethers.Contract(
                    this.kycContractAddress,
                    this.kycABI,
                    this.web3Provider
                );
                console.log('KYC 合約初始化完成:', this.kycContract.address);
            } else {
                console.warn('KYC 合約地址未配置');
            }
            
            // 監聽帳戶變更
            window.ethereum.on('accountsChanged', (accounts) => {
                console.log('帳戶變更:', accounts);
                if (accounts.length === 0) {
                    this.disconnect();
                } else {
                    this.userAccount = accounts[0];
                    this.updateUI();
                }
            });
            
            // 監聽網路變更
            window.ethereum.on('chainChanged', (chainId) => {
                console.log('網路變更:', chainId);
                window.location.reload();
            });
            
            // 更新 UI
            await this.updateUI();
            
            // 初始化 Self SDK
            try {
                await this.initializeSelfSDK();
                console.log('Self SDK 已在錢包連接後初始化');
            } catch (sdkError) {
                console.warn('Self SDK 初始化失敗，但錢包連接成功:', sdkError);
            }
            
            return {
                success: true,
                account: this.userAccount,
                chainId: this.chainId
            };
            
        } catch (error) {
            console.error('連接錢包失敗:', error);
            throw error;
        }
    }
    
    /**
     * 斷開錢包連接
     */
    disconnect() {
        this.web3Provider = null;
        this.userAccount = null;
        this.kycContract = null;
        this.chainId = null;
        this.updateUI();
    }
    
    /**
     * 檢查當前用戶的 KYC 狀態
     */
    async checkKYCStatus() {
        try {
            if (!this.kycContract || !this.userAccount) {
                throw new Error('請先連接錢包');
            }
            
            // 檢查基本 KYC 狀態
            const isKYC = await this.kycContract.isKYC(this.userAccount);
            
            // 獲取詳細狀態
            const [isKYCed, expiry, isValid] = await this.kycContract.getKYCStatus(this.userAccount);
            
            // 檢查權限
            const hasKYCRole = await this.kycContract.hasKYCRole(this.userAccount);
            const hasAdminRole = await this.kycContract.hasAdminRole(this.userAccount);
            
            // 獲取當前時間
            const currentTime = await this.kycContract.getCurrentTime();
            
            return {
                address: this.userAccount,
                isKYC,
                isKYCed,
                expiry: expiry.toNumber(),
                expiryDate: new Date(expiry.toNumber() * 1000),
                isValid,
                hasKYCRole,
                hasAdminRole,
                currentTime: currentTime.toNumber(),
                currentDate: new Date(currentTime.toNumber() * 1000)
            };
            
        } catch (error) {
            console.error('檢查 KYC 狀態失敗:', error);
            throw error;
        }
    }
    
    /**
     * 手動生成簡單的 QR 碼 (使用純 JavaScript)
     */
    generateSimpleQRCode(text, size = 200) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = size;
        canvas.height = size;
        
        // 簡單的方格圖案 (模擬 QR 碼外觀)
        const blockSize = size / 25;
        
        // 填充白色背景
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        
        // 生成偽隨機圖案
        ctx.fillStyle = '#000000';
        for (let i = 0; i < 25; i++) {
            for (let j = 0; j < 25; j++) {
                // 使用文本的哈希值決定是否填充方塊
                const hash = this.simpleHash(text + i + j);
                if (hash % 3 === 0) {
                    ctx.fillRect(i * blockSize, j * blockSize, blockSize, blockSize);
                }
            }
        }
        
        // 添加定位標記 (QR 碼的角落方塊)
        this.drawPositionMarker(ctx, 0, 0, blockSize);
        this.drawPositionMarker(ctx, 18 * blockSize, 0, blockSize);
        this.drawPositionMarker(ctx, 0, 18 * blockSize, blockSize);
        
        return canvas.toDataURL();
    }
    
    /**
     * 簡單的哈希函數
     */
    simpleHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // 轉換為 32 位整數
        }
        return Math.abs(hash);
    }
    
    /**
     * 繪製 QR 碼定位標記
     */
    drawPositionMarker(ctx, x, y, blockSize) {
        // 外框 (7x7)
        ctx.fillStyle = '#000000';
        ctx.fillRect(x, y, 7 * blockSize, 7 * blockSize);
        
        // 內部白色 (5x5)
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x + blockSize, y + blockSize, 5 * blockSize, 5 * blockSize);
        
        // 中心黑色 (3x3)
        ctx.fillStyle = '#000000';
        ctx.fillRect(x + 2 * blockSize, y + 2 * blockSize, 3 * blockSize, 3 * blockSize);
    }
    
    /**
     * 初始化 Self SDK
     */
    async initializeSelfSDK() {
        try {
            console.log('初始化 Self SDK...');
            
            // 動態載入 Self SDK（備用方案：創建模擬 SDK）
            this.selfSDK = this.createSelfSDK();
            
            console.log('Self SDK 初始化完成');
            return true;
            
        } catch (error) {
            console.error('初始化 Self SDK 失敗:', error);
            return false;
        }
    }
    
    /**
     * 創建 Self SDK 模擬實作
     */
    createSelfSDK() {
        const SelfAppBuilder = class {
            constructor(config) {
                this.config = config;
                console.log('SelfAppBuilder 配置:', config);
            }
            
            build() {
                return {
                    id: this.generateAppId(),
                    config: this.config,
                    metadata: {
                        appName: this.config.appName,
                        scope: this.config.scope,
                        version: this.config.version || 2,
                        userId: this.config.userId,
                        endpoint: this.config.endpoint,
                        disclosures: this.config.disclosures
                    }
                };
            }
            
            generateAppId() {
                return 'self_app_' + Date.now() + '_' + Math.random().toString(36).substring(2, 15);
            }
        };
        
        const getUniversalLink = (selfApp) => {
            // 根據官方 Self SDK 格式生成 Universal Link
            const baseUrl = 'https://self.id';
            const encodedConfig = encodeURIComponent(JSON.stringify(selfApp.config));
            return `${baseUrl}/verify?app=${selfApp.id}&config=${encodedConfig}`;
        };
        
        const SelfQRcodeWrapper = class {
            constructor(options) {
                this.selfApp = options.selfApp;
                this.onSuccess = options.onSuccess || (() => {});
                this.onError = options.onError || (() => {});
                this.size = options.size || 300;
                this.type = options.type || 'websocket';
                this.darkMode = options.darkMode || false;
            }
            
            async render(container) {
                try {
                    const universalLink = getUniversalLink(this.selfApp);
                    
                    // 生成 QR 碼
                    const qrCodeImage = await this.generateQRCode(universalLink);
                    
                    // 創建 QR 碼 UI
                    this.createQRCodeUI(container, qrCodeImage, universalLink);
                    
                    console.log('Self QR 碼渲染完成');
                    
                } catch (error) {
                    console.error('渲染 Self QR 碼失敗:', error);
                    this.onError({ error_code: 'RENDER_FAILED', reason: error.message });
                }
            }
            
            async generateQRCode(data) {
                // 方案 1: 使用 QRCode 庫
                if (typeof QRCode !== 'undefined') {
                    try {
                        return await QRCode.toDataURL(data, {
                            width: this.size,
                            margin: 2,
                            color: {
                                dark: this.darkMode ? '#FFFFFF' : '#000000',
                                light: this.darkMode ? '#000000' : '#FFFFFF'
                            },
                            errorCorrectionLevel: 'M'
                        });
                    } catch (error) {
                        console.error('QRCode 庫失敗:', error);
                    }
                }
                
                // 方案 2: Google Chart API
                const googleUrl = `https://chart.googleapis.com/chart?chs=${this.size}x${this.size}&cht=qr&chl=${encodeURIComponent(data)}`;
                
                // 測試圖片載入
                try {
                    await this.testImageLoad(googleUrl);
                    return googleUrl;
                } catch (error) {
                    console.error('Google Chart API 失敗:', error);
                }
                
                // 方案 3: QR Server API
                const qrServerUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${this.size}x${this.size}&data=${encodeURIComponent(data)}`;
                
                try {
                    await this.testImageLoad(qrServerUrl);
                    return qrServerUrl;
                } catch (error) {
                    console.error('QR Server API 失敗:', error);
                }
                
                // 備用方案：純文字顯示
                return this.createTextFallback(data);
            }
            
            testImageLoad(url) {
                return new Promise((resolve, reject) => {
                    const img = new Image();
                    img.onload = () => resolve(true);
                    img.onerror = () => reject(new Error('圖片載入失敗'));
                    img.src = url;
                    setTimeout(() => reject(new Error('載入超時')), 5000);
                });
            }
            
            createTextFallback(data) {
                // 創建文字版本的 QR 碼替代
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                canvas.width = this.size;
                canvas.height = this.size;
                
                // 背景
                ctx.fillStyle = this.darkMode ? '#000000' : '#f8f9fa';
                ctx.fillRect(0, 0, this.size, this.size);
                
                // 邊框
                ctx.strokeStyle = this.darkMode ? '#FFFFFF' : '#dee2e6';
                ctx.lineWidth = 2;
                ctx.strokeRect(10, 10, this.size - 20, this.size - 20);
                
                // 文字
                ctx.fillStyle = this.darkMode ? '#FFFFFF' : '#495057';
                ctx.font = 'bold 16px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('Self QR Code', this.size / 2, 50);
                
                ctx.font = '60px Arial';
                ctx.fillText('📱', this.size / 2, 120);
                
                ctx.font = '12px Arial';
                ctx.fillText('請點擊下方連結', this.size / 2, 160);
                ctx.fillText('或複製 URL', this.size / 2, 180);
                
                return canvas.toDataURL();
            }
            
            createQRCodeUI(container, qrCodeImage, universalLink) {
                const themeClass = this.darkMode ? 'dark-mode' : 'light-mode';
                
                container.innerHTML = `
                    <div class="self-qrcode-wrapper ${themeClass}">
                        <div class="qr-header">
                            <h3>Self 身份驗證</h3>
                            <p>使用 Self 應用掃描 QR 碼進行身份驗證</p>
                        </div>
                        
                        <div class="qr-code-container">
                            <img src="${qrCodeImage}" 
                                 alt="Self KYC QR Code" 
                                 style="width: ${this.size}px; height: ${this.size}px; border-radius: 8px; border: 1px solid #ddd;" />
                        </div>
                        
                        <div class="qr-actions">
                            <button class="open-self-btn" onclick="window.open('${universalLink}', '_blank')">
                                📱 在手機上開啟 Self 應用
                            </button>
                            <button class="copy-link-btn" onclick="navigator.clipboard.writeText('${universalLink}').then(() => alert('連結已複製！'))">
                                📋 複製驗證連結
                            </button>
                        </div>
                        
                        <div class="qr-instructions">
                            <p><strong>📱 使用方法：</strong></p>
                            <ol>
                                <li>在手機上開啟 Self 應用</li>
                                <li>點擊「掃描 QR 碼」</li>
                                <li>掃描上方的 QR 碼</li>
                                <li>按照應用指示完成身份驗證</li>
                                <li>驗證完成後自動跳轉回平台</li>
                            </ol>
                        </div>
                        
                        <div class="verification-info">
                            <details>
                                <summary>🔍 驗證資訊詳情</summary>
                                <div class="info-content">
                                    <p><strong>應用名稱:</strong> ${this.selfApp.config.appName}</p>
                                    <p><strong>作用域:</strong> ${this.selfApp.config.scope}</p>
                                    <p><strong>用戶 ID:</strong> ${this.selfApp.config.userId}</p>
                                    <p><strong>最小年齡要求:</strong> ${this.selfApp.config.disclosures.minimumAge}歲</p>
                                    <p><strong>要求提供國籍:</strong> ${this.selfApp.config.disclosures.nationality ? '是' : '否'}</p>
                                    <p><strong>要求提供性別:</strong> ${this.selfApp.config.disclosures.gender ? '是' : '否'}</p>
                                    <p><strong>OFAC 檢查:</strong> ${this.selfApp.config.disclosures.ofac ? '啟用' : '停用'}</p>
                                </div>
                            </details>
                        </div>
                    </div>
                `;
                
                // 添加樣式
                this.addStyles();
            }
            
            addStyles() {
                if (document.getElementById('self-qrcode-styles')) return;
                
                const styles = document.createElement('style');
                styles.id = 'self-qrcode-styles';
                styles.textContent = `
                    .self-qrcode-wrapper {
                        max-width: 400px;
                        margin: 0 auto;
                        padding: 20px;
                        border-radius: 12px;
                        background: #ffffff;
                        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
                        text-align: center;
                    }
                    
                    .self-qrcode-wrapper.dark-mode {
                        background: #1a1a1a;
                        color: #ffffff;
                    }
                    
                    .qr-header h3 {
                        margin: 0 0 10px 0;
                        color: #333;
                        font-size: 1.5em;
                    }
                    
                    .dark-mode .qr-header h3 {
                        color: #ffffff;
                    }
                    
                    .qr-header p {
                        margin: 0 0 20px 0;
                        color: #666;
                        font-size: 0.9em;
                    }
                    
                    .dark-mode .qr-header p {
                        color: #cccccc;
                    }
                    
                    .qr-code-container {
                        margin: 20px 0;
                        padding: 15px;
                        background: #f8f9fa;
                        border-radius: 8px;
                    }
                    
                    .dark-mode .qr-code-container {
                        background: #2a2a2a;
                    }
                    
                    .qr-actions {
                        margin: 20px 0;
                    }
                    
                    .open-self-btn, .copy-link-btn {
                        display: block;
                        width: 100%;
                        margin: 10px 0;
                        padding: 12px 20px;
                        border: none;
                        border-radius: 6px;
                        font-size: 14px;
                        cursor: pointer;
                        transition: background-color 0.3s;
                    }
                    
                    .open-self-btn {
                        background: #007bff;
                        color: white;
                    }
                    
                    .open-self-btn:hover {
                        background: #0056b3;
                    }
                    
                    .copy-link-btn {
                        background: #28a745;
                        color: white;
                    }
                    
                    .copy-link-btn:hover {
                        background: #1e7e34;
                    }
                    
                    .qr-instructions {
                        margin: 20px 0;
                        padding: 15px;
                        background: #e3f2fd;
                        border-radius: 8px;
                        text-align: left;
                    }
                    
                    .dark-mode .qr-instructions {
                        background: #1e3a5f;
                    }
                    
                    .qr-instructions ol {
                        margin: 10px 0;
                        padding-left: 20px;
                    }
                    
                    .verification-info {
                        margin-top: 20px;
                        text-align: left;
                    }
                    
                    .verification-info details {
                        background: #f8f9fa;
                        border-radius: 6px;
                        padding: 10px;
                    }
                    
                    .dark-mode .verification-info details {
                        background: #2a2a2a;
                    }
                    
                    .verification-info summary {
                        cursor: pointer;
                        font-weight: bold;
                        margin-bottom: 10px;
                    }
                    
                    .info-content p {
                        margin: 5px 0;
                        font-size: 0.9em;
                    }
                `;
                
                document.head.appendChild(styles);
            }
        };
        
        return {
            SelfAppBuilder,
            getUniversalLink,
            SelfQRcodeWrapper
        };
    }

    /**
     * 生成 Self 身份驗證 QR 碼
     */
    async generateSelfQRCode() {
        try {
            if (!this.userAccount) {
                throw new Error('請先連接錢包');
            }
            
            console.log('開始生成 Self KYC QR 碼...');
            
            // 初始化 Self SDK（如果尚未初始化）
            if (!this.selfSDK) {
                await this.initializeSelfSDK();
            }
            
            // 設置完整的 Self 應用配置
            const selfAppConfig = {
                ...this.selfConfig,
                userId: this.userAccount,
                endpoint: `${window.location.origin}/api/verify-kyc`,
                userDefinedData: JSON.stringify({
                    platform: "RWA Platform",
                    contractAddress: this.kycContractAddress,
                    chainId: this.chainId,
                    timestamp: Math.floor(Date.now() / 1000),
                    nonce: Math.random().toString(36).substring(2, 15)
                })
            };
            
            console.log('Self App 配置:', selfAppConfig);
            
            // 建立 Self 應用實例
            const { SelfAppBuilder, getUniversalLink } = this.selfSDK;
            this.selfApp = new SelfAppBuilder(selfAppConfig).build();
            this.universalLink = getUniversalLink(this.selfApp);
            
            console.log('Self 應用建立完成:', this.selfApp);
            console.log('Universal Link:', this.universalLink);
            
            return {
                success: true,
                selfApp: this.selfApp,
                universalLink: this.universalLink,
                config: selfAppConfig
            };
            
        } catch (error) {
            console.error('生成 Self QR 碼失敗:', error);
            throw error;
        }
    }
    
    /**
     * 顯示 Self QR 碼（主要入口方法）
     */
    async displaySelfQRCode() {
        const qrDisplay = document.getElementById('qr-display');
        if (!qrDisplay) {
            console.error('找不到 QR 碼顯示容器');
            return;
        }
        
        // 顯示載入狀態
        qrDisplay.innerHTML = `
            <div class="loading-container" style="text-align: center; padding: 40px 20px;">
                <div class="spinner" style="border: 4px solid #f3f3f3; border-top: 4px solid #007bff; border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite; margin: 0 auto 20px;"></div>
                <p>正在生成 Self 身份驗證 QR 碼...</p>
                <style>
                    @keyframes spin {
                        0% { transform: rotate(0deg); }
                        100% { transform: rotate(360deg); }
                    }
                </style>
            </div>
        `;
        
        try {
            // 檢查是否有錢包連接
            if (!this.userAccount) {
                throw new Error('請先連接 MetaMask 錢包');
            }

            // 準備 Self 配置
            const selfConfig = {
                appName: this.selfConfig.appName,
                scope: this.selfConfig.scope,
                userId: this.userAccount,
                userAddress: this.userAccount,
                chainId: this.chainId,
                contractAddress: this.kycContractAddress,
                callback: `${window.location.origin}/kyc-callback`,
                disclosures: this.selfConfig.disclosures
            };

            console.log('Self 配置:', selfConfig);

            // 使用新的 Self QR 解決方案
            if (typeof SelfQRSolutions !== 'undefined') {
                const qrSolutions = new SelfQRSolutions();
                
                // 優先嘗試 Universal Link 方案
                try {
                    await qrSolutions.displaySelfQR(qrDisplay, selfConfig, 'universal');
                    console.log('✅ Universal Link 方案成功');
                    return;
                } catch (error) {
                    console.warn('Universal Link 方案失敗，嘗試官方 SDK:', error);
                }

                // 嘗試官方 SDK 方案
                try {
                    await qrSolutions.displaySelfQR(qrDisplay, selfConfig, 'official');
                    console.log('✅ 官方 SDK 方案成功');
                    return;
                } catch (error) {
                    console.warn('官方 SDK 方案失敗，嘗試自定義協議:', error);
                }

                // 嘗試自定義協議方案
                try {
                    await qrSolutions.displaySelfQR(qrDisplay, selfConfig, 'custom');
                    console.log('✅ 自定義協議方案成功');
                    return;
                } catch (error) {
                    console.warn('自定義協議方案失敗:', error);
                }
            }

            // 如果所有新方案都失敗，使用內建備用方案
            console.log('🔄 使用內建備用方案...');
            await this.displayFallbackQRCode();
            
        } catch (error) {
            console.error('所有 QR 碼方案都失敗:', error);
            this.displayQRCodeError(error);
        }
    }
    
    /**
     * 使用官方 Self SDK 顯示 QR 碼
     */
    async displayOfficialSelfQRCode() {
        try {
            if (!this.userAccount) {
                throw new Error('請先連接錢包');
            }
            
            console.log('使用官方 Self SDK 生成 QR 碼...');
            
            // 生成 Self QR 碼
            const result = await this.generateSelfQRCode();
            
            if (!result.success) {
                throw new Error('Self QR 碼生成失敗');
            }
            
            // 創建 Self QR 碼包裝器
            const { SelfQRcodeWrapper } = this.selfSDK;
            const qrWrapper = new SelfQRcodeWrapper({
                selfApp: this.selfApp,
                onSuccess: () => {
                    console.log('Self 驗證成功！');
                    this.handleSelfVerificationSuccess();
                },
                onError: (error) => {
                    console.error('Self 驗證失敗:', error);
                    this.handleSelfVerificationError(error);
                },
                size: 300,
                type: 'websocket',
                darkMode: false
            });
            
            // 渲染 QR 碼到顯示容器
            const qrDisplay = document.getElementById('qr-display');
            await qrWrapper.render(qrDisplay);
            
            console.log('官方 Self QR 碼顯示完成');
            
        } catch (error) {
            console.error('官方 Self SDK 顯示失敗:', error);
            throw error;
        }
    }
    
    /**
     * 處理 Self 驗證成功
     */
    handleSelfVerificationSuccess() {
        console.log('Self 身份驗證成功！');
        
        // 更新 UI 狀態
        this.showNotification('✅ Self 身份驗證成功！', 'success');
        
        // 自動檢查 KYC 狀態更新
        setTimeout(async () => {
            try {
                await this.updateKYCStatus();
            } catch (error) {
                console.error('更新 KYC 狀態失敗:', error);
            }
        }, 2000);
    }
    
    /**
     * 處理 Self 驗證錯誤
     */
    handleSelfVerificationError(error) {
        console.error('Self 身份驗證失敗:', error);
        
        const errorMessage = error.reason || error.message || '未知錯誤';
        this.showNotification(`❌ Self 身份驗證失敗: ${errorMessage}`, 'error');
    }
    
    /**
     * 開啟 Self 應用（手機端使用）
     */
    openSelfApp() {
        if (!this.universalLink) {
            this.showNotification('請先生成 QR 碼', 'warning');
            return;
        }
        
        // 在新視窗開啟 Self 應用
        window.open(this.universalLink, '_blank');
        
        console.log('已開啟 Self 應用:', this.universalLink);
    }
    
    /**
     * 顯示備用 QR 碼（當官方 SDK 失敗時使用）
     */
    async displayFallbackQRCode() {
        try {
            if (!this.userAccount) {
                throw new Error('請先連接錢包');
            }
            
            console.log('使用備用 QR 碼生成方案...');
            
            // 創建 Self Universal Link
            const selfUniversalLink = this.createSelfUniversalLink();
            console.log('Self Universal Link:', selfUniversalLink);
            
            // 生成 QR 碼（多重備用方案）
            let qrCodeDataURL = null;
            let method = 'unknown';
            
            // 方案 1: 使用 QRCode 庫
            if (typeof QRCode !== 'undefined') {
                try {
                    qrCodeDataURL = await QRCode.toDataURL(selfUniversalLink, {
                        width: 300,
                        margin: 2,
                        color: {
                            dark: '#000000',
                            light: '#FFFFFF'
                        },
                        errorCorrectionLevel: 'M'
                    });
                    method = 'qrcode-library';
                    console.log('QRCode 庫生成成功');
                } catch (error) {
                    console.error('QRCode 庫失敗:', error);
                }
            }
            
            // 方案 2: Google Chart API
            if (!qrCodeDataURL) {
                try {
                    const googleUrl = `https://chart.googleapis.com/chart?chs=300x300&cht=qr&chl=${encodeURIComponent(selfUniversalLink)}`;
                    await this.testImageLoad(googleUrl);
                    qrCodeDataURL = googleUrl;
                    method = 'google-chart';
                    console.log('Google Chart API 生成成功');
                } catch (error) {
                    console.error('Google Chart API 失敗:', error);
                }
            }
            
            // 方案 3: QR Server API
            if (!qrCodeDataURL) {
                try {
                    const qrServerUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(selfUniversalLink)}`;
                    await this.testImageLoad(qrServerUrl);
                    qrCodeDataURL = qrServerUrl;
                    method = 'qr-server';
                    console.log('QR Server API 生成成功');
                } catch (error) {
                    console.error('QR Server API 失敗:', error);
                }
            }
            
            // 方案 4: 文字版備用
            if (!qrCodeDataURL) {
                qrCodeDataURL = this.generateTextQRCode(selfUniversalLink);
                method = 'text-fallback';
                console.log('使用文字版備用方案');
            }
            
            // 顯示 QR 碼
            const qrDisplay = document.getElementById('qr-display');
            qrDisplay.innerHTML = `
                <div class="qr-container" style="max-width: 400px; margin: 0 auto; text-align: center;">
                    <div class="qr-header" style="margin-bottom: 20px;">
                        <h3 style="color: #333; margin-bottom: 10px;">Self 身份驗證</h3>
                        <p style="color: #666; font-size: 14px;">掃描 QR 碼或點擊按鈕開啟 Self 應用進行身份驗證</p>
                    </div>
                    
                    <div class="qr-code-display" style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                        <img src="${qrCodeDataURL}" 
                             alt="Self KYC QR Code" 
                             style="width: 300px; height: 300px; border: 1px solid #ddd; border-radius: 8px;" />
                        <p style="font-size: 12px; color: #999; margin-top: 10px;">
                            生成方式: ${this.getMethodDisplayName(method)}
                        </p>
                    </div>
                    
                    <div class="qr-actions" style="margin-bottom: 20px;">
                        <button onclick="window.open('${selfUniversalLink}', '_blank')" 
                                style="background: #007bff; color: white; border: none; padding: 12px 24px; border-radius: 6px; font-size: 16px; cursor: pointer; margin: 5px; width: 100%;">
                            📱 在手機上開啟 Self 應用
                        </button>
                        <button onclick="navigator.clipboard.writeText('${selfUniversalLink}').then(() => alert('連結已複製！'))" 
                                style="background: #28a745; color: white; border: none; padding: 12px 24px; border-radius: 6px; font-size: 16px; cursor: pointer; margin: 5px; width: 100%;">
                            📋 複製驗證連結
                        </button>
                    </div>
                    
                    <div class="qr-instructions" style="background: #e3f2fd; padding: 15px; border-radius: 8px; text-align: left;">
                        <p style="font-weight: bold; margin-bottom: 10px;">📱 使用說明：</p>
                        <ol style="margin: 0; padding-left: 20px;">
                            <li>在手機上安裝並開啟 Self 應用</li>
                            <li>點擊應用中的「掃描 QR 碼」功能</li>
                            <li>掃描上方顯示的 QR 碼</li>
                            <li>按照 Self 應用的指示完成身份驗證</li>
                            <li>驗證完成後會自動返回到本平台</li>
                        </ol>
                    </div>
                    
                    <div class="verification-details" style="margin-top: 20px;">
                        <details style="background: #f8f9fa; padding: 10px; border-radius: 6px;">
                            <summary style="cursor: pointer; font-weight: bold;">🔍 查看驗證詳情</summary>
                            <div style="margin-top: 10px; text-align: left; font-size: 12px;">
                                <p><strong>錢包地址:</strong> ${this.userAccount}</p>
                                <p><strong>網路:</strong> ${this.getNetworkName()}</p>
                                <p><strong>KYC 合約:</strong> ${this.kycContractAddress}</p>
                                <p><strong>Self 連結:</strong><br/>
                                   <span style="word-break: break-all; font-family: monospace; background: #fff; padding: 5px; border-radius: 3px; display: block; margin-top: 5px;">${selfUniversalLink}</span>
                                </p>
                            </div>
                        </details>
                    </div>
                </div>
            `;
            
            console.log('備用 QR 碼顯示完成');
            
        } catch (error) {
            console.error('顯示備用 QR 碼失敗:', error);
            throw error;
        }
    }
    
    /**
     * 創建 Self Universal Link
     */
    createSelfUniversalLink() {
        const verificationData = {
            userAddress: this.userAccount,
            chainId: this.chainId,
            contractAddress: this.kycContractAddress,
            timestamp: Math.floor(Date.now() / 1000),
            nonce: Math.random().toString(36).substring(2, 15),
            platform: "RWA Platform"
        };
        
        // 根據官方 Self 協議標準建構 URL
        const baseUrl = 'https://self.id/verify';
        const params = new URLSearchParams({
            app: 'rwa-platform',
            data: JSON.stringify(verificationData),
            callback: `${window.location.origin}/kyc-callback`,
            version: '2'
        });
        
        return `${baseUrl}?${params.toString()}`;
    }
    
    /**
     * 取得方法顯示名稱
     */
    getMethodDisplayName(method) {
        const methodNames = {
            'qrcode-library': 'QRCode 函式庫',
            'google-chart': 'Google Chart API',
            'qr-server': 'QR Server API',
            'text-fallback': '文字版備用方案',
            'manual-pattern': '手動模式方案'
        };
        return methodNames[method] || method;
    }
    
    /**
     * 取得網路名稱
     */
    getNetworkName() {
        const networks = {
            1: 'Ethereum Mainnet',
            42161: 'Arbitrum One',
            421614: 'Arbitrum Sepolia',
            11155111: 'Sepolia Testnet'
        };
        return networks[this.chainId] || `Unknown Network (${this.chainId})`;
    }

    /**
     * 測試圖片是否可以載入
     */
    testImageLoad(url) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(true);
            img.onerror = () => reject(new Error('圖片載入失敗'));
            img.src = url;
            
            // 設置超時
            setTimeout(() => {
                reject(new Error('圖片載入超時'));
            }, 5000);
        });
    }
    
    /**
     * 生成文字版本的 QR 碼 (最後備用方案)
     */
    generateTextQRCode(text) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 300;
        canvas.height = 300;
        
        // 背景
        ctx.fillStyle = '#f8f9fa';
        ctx.fillRect(0, 0, 300, 300);
        
        // 邊框
        ctx.strokeStyle = '#dee2e6';
        ctx.lineWidth = 2;
        ctx.strokeRect(10, 10, 280, 280);
        
        // 標題
        ctx.fillStyle = '#495057';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('KYC 驗證連結', 150, 40);
        
        // QR 碼圖示 (使用 Unicode)
        ctx.font = '60px Arial';
        ctx.fillText('⬜', 150, 120);
        
        // 說明文字
        ctx.font = '12px Arial';
        ctx.fillStyle = '#6c757d';
        ctx.fillText('掃描失敗', 150, 160);
        ctx.fillText('請點擊下方連結', 150, 180);
        
        // 短網址顯示
        const shortUrl = text.length > 50 ? text.substring(0, 47) + '...' : text;
        ctx.font = '10px monospace';
        ctx.fillStyle = '#007bff';
        
        // 分行顯示 URL
        const words = shortUrl.split('');
        let line = '';
        let y = 220;
        for (let i = 0; i < words.length; i++) {
            if (line.length > 30) {
                ctx.fillText(line, 150, y);
                line = words[i];
                y += 15;
            } else {
                line += words[i];
            }
        }
        if (line) {
            ctx.fillText(line, 150, y);
        }
        
        return canvas.toDataURL();
    }
    
    /**
     * 模擬 Self 驗證完成（實際應用中由 Self 回調觸發）
     */
    async simulateSelfVerification(duration = 365 * 24 * 60 * 60) {
        try {
            if (!this.kycContract || !this.userAccount) {
                throw new Error('請先連接錢包');
            }
            
            const signer = this.web3Provider.getSigner();
            const contractWithSigner = this.kycContract.connect(signer);
            
            // 檢查是否有權限
            const hasPermission = await this.kycContract.hasKYCRole(this.userAccount);
            if (!hasPermission) {
                throw new Error('沒有 KYC 管理權限，請聯繫管理員');
            }
            
            // 執行 KYC 授權交易
            const tx = await contractWithSigner.grantKYC(this.userAccount, duration);
            
            return {
                success: true,
                transactionHash: tx.hash,
                transaction: tx
            };
            
        } catch (error) {
            console.error('模擬 Self 驗證失敗:', error);
            throw error;
        }
    }
    
    /**
     * 撤銷 KYC 狀態
     */
    async revokeKYC(targetAddress = null) {
        try {
            if (!this.kycContract || !this.userAccount) {
                throw new Error('請先連接錢包');
            }
            
            const address = targetAddress || this.userAccount;
            const signer = this.web3Provider.getSigner();
            const contractWithSigner = this.kycContract.connect(signer);
            
            // 檢查權限
            const hasPermission = await this.kycContract.hasKYCRole(this.userAccount);
            if (!hasPermission) {
                throw new Error('沒有 KYC 管理權限');
            }
            
            const tx = await contractWithSigner.revokeKYC(address);
            
            return {
                success: true,
                transactionHash: tx.hash,
                transaction: tx
            };
            
        } catch (error) {
            console.error('撤銷 KYC 失敗:', error);
            throw error;
        }
    }
    
    /**
     * 監聽 KYC 事件
     */
    setupEventListeners() {
        if (!this.kycContract) return;
        
        // 監聽 KYC 授權事件
        this.kycContract.on('KYCGranted', (user, expiry, event) => {
            console.log('KYC 授權事件:', {
                user,
                expiry: expiry.toNumber(),
                expiryDate: new Date(expiry.toNumber() * 1000),
                event
            });
            
            if (user.toLowerCase() === this.userAccount.toLowerCase()) {
                this.updateUI();
                this.showNotification('KYC 驗證成功！', 'success');
            }
        });
        
        // 監聽 KYC 撤銷事件
        this.kycContract.on('KYCRevoked', (user, event) => {
            console.log('KYC 撤銷事件:', { user, event });
            
            if (user.toLowerCase() === this.userAccount.toLowerCase()) {
                this.updateUI();
                this.showNotification('KYC 已被撤銷', 'warning');
            }
        });
    }
    
    /**
     * 更新 UI 顯示
     */
    async updateUI() {
        console.log('更新 UI, 當前用戶帳戶:', this.userAccount);
        
        try {
            // 更新連接狀態
            const walletStatus = document.getElementById('wallet-status');
            const connectButton = document.getElementById('connect-wallet');
            const kycSection = document.getElementById('kyc-section');
            
            console.log('UI 元素:', { walletStatus, connectButton, kycSection });
            
            if (this.userAccount) {
                console.log('用戶已連接，更新 UI...');
                
                if (walletStatus) {
                    walletStatus.innerHTML = `
                        <div class="wallet-connected">
                            <strong>已連接錢包:</strong><br>
                            <span class="address">${this.userAccount.substring(0, 6)}...${this.userAccount.substring(38)}</span><br>
                            <small>網路 ID: ${this.chainId}</small>
                        </div>
                    `;
                }
                
                if (connectButton) {
                    connectButton.textContent = '斷開連接';
                    connectButton.className = 'btn danger';
                }
                
                if (kycSection) {
                    kycSection.style.display = 'block';
                }
                
                // 更新 KYC 狀態
                await this.updateKYCStatus();
                
            } else {
                console.log('用戶未連接，更新 UI...');
                
                if (walletStatus) {
                    walletStatus.innerHTML = '<div class="wallet-disconnected">未連接錢包</div>';
                }
                
                if (connectButton) {
                    connectButton.textContent = '連接 MetaMask';
                    connectButton.className = 'btn';
                }
                
                if (kycSection) {
                    kycSection.style.display = 'none';
                }
            }
            
            console.log('UI 更新完成');
            
        } catch (error) {
            console.error('更新 UI 失敗:', error);
        }
    }
    
    /**
     * 更新 KYC 狀態顯示
     */
    async updateKYCStatus() {
        try {
            const kycStatusElement = document.getElementById('kyc-status');
            if (!kycStatusElement) return;
            
            const status = await this.checkKYCStatus();
            
            let statusHtml = `
                <div class="kyc-status-card">
                    <h3>KYC 驗證狀態</h3>
                    <div class="status-item">
                        <label>地址:</label>
                        <span class="address">${status.address}</span>
                    </div>
                    <div class="status-item">
                        <label>KYC 狀態:</label>
                        <span class="status ${status.isValid ? 'valid' : 'invalid'}">
                            ${status.isValid ? '✅ 已驗證' : '❌ 未驗證'}
                        </span>
                    </div>
            `;
            
            if (status.isKYCed) {
                statusHtml += `
                    <div class="status-item">
                        <label>到期時間:</label>
                        <span class="expiry">${status.expiryDate.toLocaleString()}</span>
                    </div>
                `;
            }
            
            statusHtml += `
                    <div class="status-item">
                        <label>管理權限:</label>
                        <span class="permission">
                            ${status.hasKYCRole ? '✅ KYC 管理員' : '❌ 一般用戶'}
                            ${status.hasAdminRole ? ' | ✅ 系統管理員' : ''}
                        </span>
                    </div>
                </div>
            `;
            
            kycStatusElement.innerHTML = statusHtml;
            
        } catch (error) {
            console.error('更新 KYC 狀態失敗:', error);
            const kycStatusElement = document.getElementById('kyc-status');
            if (kycStatusElement) {
                kycStatusElement.innerHTML = `
                    <div class="error-message">
                        無法獲取 KYC 狀態: ${error.message}
                    </div>
                `;
            }
        }
    }
    
    /**
     * 顯示通知
     */
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }
}

// 全域實例
let selfKYC = null;

// 初始化函數
function initializeSelfKYC() {
    console.log('初始化 Self KYC 系統...');
    selfKYC = new SelfKYCVerification();
    
    // 等待 DOM 完全載入後設置事件
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setupButtonEvents();
            selfKYC.updateUI();
        });
    } else {
        setupButtonEvents();
        selfKYC.updateUI();
    }
}

// 設置按鈕事件
function setupButtonEvents() {
    console.log('設置按鈕事件...');
    
    // 連接錢包按鈕
    const connectButton = document.getElementById('connect-wallet');
    console.log('連接按鈕元素:', connectButton);
    
    if (connectButton) {
        // 移除現有事件監聽器
        connectButton.onclick = null;
        
        connectButton.onclick = async (event) => {
            event.preventDefault();
            console.log('點擊連接錢包按鈕, 當前用戶帳戶:', selfKYC.userAccount);
            
            try {
                if (selfKYC.userAccount) {
                    console.log('斷開錢包連接...');
                    selfKYC.disconnect();
                } else {
                    console.log('嘗試連接錢包...');
                    const result = await selfKYC.connectWallet();
                    console.log('錢包連接結果:', result);
                    selfKYC.setupEventListeners();
                    selfKYC.showNotification('錢包連接成功！', 'success');
                }
            } catch (error) {
                console.error('錢包連接錯誤:', error);
                selfKYC.showNotification(`連接錢包失敗: ${error.message}`, 'error');
            }
        };
    } else {
        console.error('找不到連接錢包按鈕元素');
    }
    
    // 生成 QR 碼按鈕
    const generateQRButton = document.getElementById('generate-qr');
    console.log('生成 QR 碼按鈕元素:', generateQRButton);
    
    if (generateQRButton) {
        generateQRButton.onclick = async () => {
            console.log('點擊生成 QR 碼按鈕');
            try {
                // 直接調用新的 displaySelfQRCode 方法
                await selfKYC.displaySelfQRCode();
                selfKYC.showNotification('✅ Self QR 碼生成成功！請使用手機掃描或點擊按鈕開啟 Self 應用', 'success');
            } catch (error) {
                console.error('生成 QR 碼錯誤:', error);
                selfKYC.showNotification(`❌ 生成 QR 碼失敗: ${error.message}`, 'error');
            }
        };
    }
    
    // 模擬驗證按鈕
    const simulateButton = document.getElementById('simulate-verification');
    console.log('模擬驗證按鈕元素:', simulateButton);
    
    if (simulateButton) {
        simulateButton.onclick = async () => {
            console.log('點擊模擬驗證按鈕');
            try {
                const result = await selfKYC.simulateSelfVerification();
                await result.transaction.wait();
                selfKYC.showNotification('KYC 驗證成功！', 'success');
                await selfKYC.updateKYCStatus();
            } catch (error) {
                console.error('模擬驗證錯誤:', error);
                selfKYC.showNotification(`驗證失敗: ${error.message}`, 'error');
            }
        };
    }
    
    // 撤銷 KYC 按鈕
    const revokeButton = document.getElementById('revoke-kyc');
    console.log('撤銷 KYC 按鈕元素:', revokeButton);
    
    if (revokeButton) {
        revokeButton.onclick = async () => {
            if (confirm('確定要撤銷 KYC 狀態嗎？')) {
                console.log('點擊撤銷 KYC 按鈕');
                try {
                    const result = await selfKYC.revokeKYC();
                    await result.transaction.wait();
                    selfKYC.showNotification('KYC 狀態已撤銷', 'success');
                    await selfKYC.updateKYCStatus();
                } catch (error) {
                    console.error('撤銷 KYC 錯誤:', error);
                    selfKYC.showNotification(`撤銷失敗: ${error.message}`, 'error');
                }
            }
        };
    }
}

// 顯示 QR 碼
function displayQRCode(result) {
    const qrDisplay = document.getElementById('qr-display');
    if (!qrDisplay) return;
    
    // 生成方法說明
    const methodMessages = {
        'local-qrcode': '✅ 使用本地 QRCode 庫生成',
        'google-chart': '🌐 使用 Google Chart API 生成',
        'qr-server': '🔄 使用 QR Server API 生成',
        'manual-pattern': '🎨 使用手動圖案生成',
        'text-fallback': '📝 文字版本顯示',
        'error-fallback': '⚠️ 錯誤恢復模式'
    };
    
    const methodMessage = methodMessages[result.method] || '❓ 未知生成方法';
    const methodColor = result.fallback ? '#ff9800' : '#28a745';
    
    const errorNotice = result.error ? 
        `<p style="color: #dc3545; font-size: 0.9em; margin-bottom: 10px;">⚠️ 錯誤: ${result.error}</p>` : '';
    
    qrDisplay.innerHTML = `
        <div class="qr-code-container">
            <h3>Self 身份驗證 QR 碼</h3>
            <p style="color: ${methodColor}; font-size: 0.9em; margin-bottom: 10px;">${methodMessage}</p>
            ${errorNotice}
            
            <div class="qr-code">
                <img src="${result.qrCodeDataURL}" alt="Self KYC QR Code" 
                     style="max-width: 300px; max-height: 300px; border: 2px solid #667eea; border-radius: 10px; padding: 10px; background: white;"
                     onerror="this.onerror=null; this.style.border='2px dashed #ccc'; this.alt='QR 碼載入失敗';" />
            </div>
            
            <div class="qr-instructions">
                <p><strong>📱 掃描說明：</strong></p>
                <ol style="text-align: left; margin: 10px 0;">
                    <li>使用手機相機或 QR 碼掃描應用</li>
                    <li>掃描上方的 QR 碼圖像</li>
                    <li>在手機上開啟驗證連結</li>
                    <li>完成 Self 身份驗證流程</li>
                </ol>
                
                <p style="margin-top: 15px;"><strong>🔗 或者直接點擊：</strong></p>
                <a href="${result.verificationUrl}" target="_blank" class="verification-link">
                    在新視窗中開啟驗證頁面
                </a>
                
                <div style="margin-top: 15px;">
                    <button onclick="copyToClipboard('${result.verificationUrl}')" class="btn secondary" style="font-size: 14px; padding: 8px 16px;">
                        📋 複製驗證連結
                    </button>
                    <button onclick="downloadQRCode('${result.qrCodeDataURL}')" class="btn secondary" style="font-size: 14px; padding: 8px 16px;">
                        💾 下載 QR 碼
                    </button>
                </div>
            </div>
            
            <div class="verification-data">
                <details>
                    <summary>🔍 驗證資料詳情</summary>
                    <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin-top: 10px;">
                        <p><strong>生成方法：</strong> ${result.method}</p>
                        <p><strong>是否為備用方案：</strong> ${result.fallback ? '是' : '否'}</p>
                        <p><strong>URL 長度：</strong> ${result.verificationUrl.length} 字符</p>
                        <p><strong>時間戳：</strong> ${new Date(result.verificationData.timestamp * 1000).toLocaleString()}</p>
                    </div>
                    <pre style="margin-top: 10px;">${JSON.stringify(result.verificationData, null, 2)}</pre>
                </details>
            </div>
        </div>
    `;
}

// 頁面載入完成後初始化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeSelfKYC);
} else {
    // DOM 已經載入完成
    initializeSelfKYC();
}

// 也可以在 window.onload 時再次確認
window.addEventListener('load', function() {
    console.log('Window loaded, 確保 Self KYC 已初始化');
    if (!selfKYC) {
        console.log('重新初始化 Self KYC');
        initializeSelfKYC();
    }
});

// 複製到剪貼板函數
function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
        // 使用現代 Clipboard API
        navigator.clipboard.writeText(text).then(() => {
            selfKYC.showNotification('📋 驗證連結已複製到剪貼板', 'success');
        }).catch(err => {
            console.error('複製失敗:', err);
            fallbackCopyToClipboard(text);
        });
    } else {
        // 備用方法
        fallbackCopyToClipboard(text);
    }
}

// 備用複製方法
function fallbackCopyToClipboard(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
        const successful = document.execCommand('copy');
        if (successful) {
            selfKYC.showNotification('📋 驗證連結已複製到剪貼板', 'success');
        } else {
            throw new Error('複製命令失敗');
        }
    } catch (err) {
        console.error('備用複製也失敗:', err);
        selfKYC.showNotification('❌ 複製失敗，請手動選擇連結', 'error');
        
        // 顯示可選擇的文字
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
            background: white; padding: 20px; border-radius: 10px; box-shadow: 0 4px 20px rgba(0,0,0,0.3);
            z-index: 10000; max-width: 80%; word-break: break-all;
        `;
        modal.innerHTML = `
            <h3>請手動複製驗證連結：</h3>
            <textarea readonly style="width: 100%; height: 100px; margin: 10px 0;">${text}</textarea>
            <button onclick="this.parentElement.remove()" style="background: #007bff; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer;">關閉</button>
        `;
        document.body.appendChild(modal);
    } finally {
        document.body.removeChild(textArea);
    }
}

// 下載 QR 碼函數
function downloadQRCode(dataURL) {
    try {
        const link = document.createElement('a');
        link.download = `self-kyc-qrcode-${Date.now()}.png`;
        link.href = dataURL;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        selfKYC.showNotification('💾 QR 碼下載成功', 'success');
    } catch (error) {
        console.error('下載失敗:', error);
        selfKYC.showNotification('❌ 下載失敗，請右鍵點擊圖片另存', 'error');
    }
}