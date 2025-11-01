/**
 * Self KYC 驗證系統 V2 - 使用官方 Self Protocol SDK
 * 整合 MetaMask 錢包和 Self 身份驗證
 */

class SelfKYCVerificationV2 {
    constructor() {
        this.web3Provider = null;
        this.userAccount = null;
        this.kycContract = null;
        this.chainId = null;
        this.selfApp = null;
        this.universalLink = null;
        
        // Self 應用配置
        this.selfConfig = {
            version: 2,
            appName: "RWA 碎片化平台",
            scope: "rwa-platform-kyc",
            endpoint: `${window.location.origin}/api/verify`,
            logoBase64: "https://i.postimg.cc/mrmVf9hm/self.png",
            endpointType: "staging_https",
            userIdType: "hex",
            userDefinedData: "RWA Platform KYC Verification",
            disclosures: {
                minimumAge: 18,
                nationality: true,
                gender: true,
                ofac: false
            }
        };
        
        // BasicKYCGate 合約 ABI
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
        
        this.initializeContracts();
    }
    
    /**
     * 初始化合約配置
     */
    initializeContracts() {
        try {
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
            
            // 請求連接錢包
            const accounts = await window.ethereum.request({
                method: 'eth_requestAccounts'
            });
            
            if (accounts.length === 0) {
                throw new Error('未選擇任何帳戶');
            }
            
            this.userAccount = accounts[0];
            this.web3Provider = new ethers.providers.Web3Provider(window.ethereum);
            
            // 獲取網路資訊
            const network = await this.web3Provider.getNetwork();
            this.chainId = network.chainId;
            
            console.log('錢包連接成功:', {
                account: this.userAccount,
                chainId: this.chainId,
                network: network.name
            });
            
            // 初始化合約實例
            if (this.kycContractAddress) {
                this.kycContract = new ethers.Contract(
                    this.kycContractAddress,
                    this.kycABI,
                    this.web3Provider
                );
            }
            
            // 監聽帳戶和網路變更
            this.setupEventListeners();
            
            // 更新 UI
            await this.updateUI();
            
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
     * 設置事件監聽器
     */
    setupEventListeners() {
        window.ethereum.on('accountsChanged', (accounts) => {
            if (accounts.length === 0) {
                this.disconnect();
            } else {
                this.userAccount = accounts[0];
                this.updateUI();
            }
        });
        
        window.ethereum.on('chainChanged', (chainId) => {
            window.location.reload();
        });
    }
    
    /**
     * 初始化 Self 應用
     */
    async initializeSelfApp() {
        try {
            if (!this.userAccount) {
                throw new Error('請先連接錢包');
            }
            
            console.log('初始化 Self 應用...');
            
            // 動態載入 Self SDK
            const { SelfAppBuilder, getUniversalLink } = await this.loadSelfSDK();
            
            // 設置用戶 ID
            this.selfConfig.userId = this.userAccount;
            
            // 建立 Self 應用
            this.selfApp = new SelfAppBuilder(this.selfConfig).build();
            
            // 生成通用連結
            this.universalLink = getUniversalLink(this.selfApp);
            
            console.log('Self 應用初始化成功:', {
                app: this.selfApp,
                universalLink: this.universalLink
            });
            
            return {
                success: true,
                app: this.selfApp,
                universalLink: this.universalLink
            };
            
        } catch (error) {
            console.error('初始化 Self 應用失敗:', error);
            throw error;
        }
    }
    
    /**
     * 動態載入 Self SDK
     */
    async loadSelfSDK() {
        try {
            // 檢查是否已載入
            if (window.SelfSDK) {
                return window.SelfSDK;
            }
            
            // 動態載入 Self SDK
            const coreModule = await import('https://unpkg.com/@selfxyz/core@latest/dist/index.js');
            const qrcodeModule = await import('https://unpkg.com/@selfxyz/qrcode@latest/dist/index.js');
            
            const SelfSDK = {
                ...coreModule,
                ...qrcodeModule
            };
            
            // 快取到全域
            window.SelfSDK = SelfSDK;
            
            return SelfSDK;
            
        } catch (error) {
            console.error('載入 Self SDK 失敗:', error);
            
            // 備用方案：使用本地實作
            return this.createFallbackSDK();
        }
    }
    
    /**
     * 建立備用 SDK (當官方 SDK 載入失敗時)
     */
    createFallbackSDK() {
        console.log('使用備用 SDK...');
        
        const SelfAppBuilder = class {
            constructor(config) {
                this.config = config;
            }
            
            build() {
                return {
                    id: this.generateAppId(),
                    config: this.config,
                    data: JSON.stringify(this.config)
                };
            }
            
            generateAppId() {
                return 'self_app_' + Math.random().toString(36).substring(2, 15);
            }
        };
        
        const getUniversalLink = (app) => {
            // 正確的 Self 協議 URL - 不是 Ceramic
            const baseUrl = 'https://self.id/verify';
            return `${baseUrl}?data=${encodeURIComponent(app.data)}`;
        };
        
        const SelfQRcodeWrapper = class {
            constructor(options) {
                this.options = options;
                this.selfApp = options.selfApp;
                this.onSuccess = options.onSuccess;
                this.onError = options.onError;
            }
            
            render(container) {
                const qrData = getUniversalLink(this.selfApp);
                this.generateQRCode(qrData, container);
            }
            
            async generateQRCode(data, container) {
                try {
                    // 使用 Google Chart API 作為備用
                    const qrUrl = `https://chart.googleapis.com/chart?chs=300x300&cht=qr&chl=${encodeURIComponent(data)}`;
                    
                    const img = document.createElement('img');
                    img.src = qrUrl;
                    img.style.width = '300px';
                    img.style.height = '300px';
                    img.style.border = '1px solid #ddd';
                    img.style.borderRadius = '8px';
                    
                    img.onload = () => {
                        container.innerHTML = '';
                        container.appendChild(img);
                        
                        // 添加說明文字
                        const notice = document.createElement('p');
                        notice.innerHTML = `
                            <strong>使用 Self 應用掃描此 QR 碼</strong><br>
                            <small>請確保您已安裝 Self 身份驗證應用</small>
                        `;
                        notice.style.textAlign = 'center';
                        notice.style.marginTop = '10px';
                        notice.style.color = '#666';
                        
                        container.appendChild(notice);
                    };
                    
                    img.onerror = () => {
                        this.showFallbackInfo(data, container);
                    };
                    
                } catch (error) {
                    console.error('生成 QR 碼失敗:', error);
                    this.showFallbackInfo(data, container);
                }
            }
            
            showFallbackInfo(data, container) {
                container.innerHTML = `
                    <div style="border: 2px dashed #ccc; padding: 20px; text-align: center; border-radius: 8px;">
                        <p><strong>無法生成 QR 碼</strong></p>
                        <p>請手動複製以下連結到 Self 應用：</p>
                        <textarea readonly style="width: 100%; height: 100px; margin: 10px 0; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">${data}</textarea>
                        <button onclick="navigator.clipboard.writeText('${data}')" style="background: #007bff; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer;">
                            複製連結
                        </button>
                    </div>
                `;
            }
        };
        
        return {
            SelfAppBuilder,
            getUniversalLink,
            SelfQRcodeWrapper
        };
    }
    
    /**
     * 生成 Self KYC QR 碼
     */
    async generateSelfQRCode() {
        try {
            console.log('開始生成 Self QR 碼...');
            
            // 初始化 Self 應用（如果尚未初始化）
            if (!this.selfApp) {
                await this.initializeSelfApp();
            }
            
            // 載入 Self SDK
            const { SelfQRcodeWrapper } = await this.loadSelfSDK();
            
            // 創建 QR 碼包裝器
            const qrWrapper = new SelfQRcodeWrapper({
                selfApp: this.selfApp,
                onSuccess: () => {
                    console.log('Self 驗證成功！');
                    this.handleSelfVerificationSuccess();
                },
                onError: (error) => {
                    console.error('Self 驗證失敗:', error);
                    this.handleSelfVerificationError(error);
                }
            });
            
            return {
                success: true,
                qrWrapper: qrWrapper,
                universalLink: this.universalLink,
                selfApp: this.selfApp
            };
            
        } catch (error) {
            console.error('生成 Self QR 碼失敗:', error);
            throw error;
        }
    }
    
    /**
     * 處理 Self 驗證成功
     */
    handleSelfVerificationSuccess() {
        console.log('Self 身份驗證成功！');
        
        // 更新 UI 狀態
        const statusElement = document.getElementById('verification-status');
        if (statusElement) {
            statusElement.innerHTML = `
                <div class="alert alert-success">
                    <h4>✅ 身份驗證成功！</h4>
                    <p>您的身份已通過 Self 協議驗證。</p>
                </div>
            `;
        }
        
        // 觸發後續流程
        this.proceedToKYCProcess();
    }
    
    /**
     * 處理 Self 驗證錯誤
     */
    handleSelfVerificationError(error) {
        console.error('Self 身份驗證失敗:', error);
        
        const statusElement = document.getElementById('verification-status');
        if (statusElement) {
            statusElement.innerHTML = `
                <div class="alert alert-error">
                    <h4>❌ 身份驗證失敗</h4>
                    <p>驗證過程中發生錯誤：${error.message || '未知錯誤'}</p>
                    <button onclick="selfKYC.generateSelfQRCode().then(result => selfKYC.displayQRCode(result))" class="btn btn-primary">
                        重新嘗試
                    </button>
                </div>
            `;
        }
    }
    
    /**
     * 顯示 QR 碼
     */
    async displayQRCode(qrResult) {
        try {
            const qrContainer = document.getElementById('qr-code-container');
            if (!qrContainer) {
                throw new Error('找不到 QR 碼容器');
            }
            
            // 清空容器
            qrContainer.innerHTML = `
                <div class="qr-display">
                    <h3>請使用 Self 應用掃描 QR 碼</h3>
                    <div id="qr-code-area" style="text-align: center; padding: 20px;">
                        <div class="loading">正在生成 QR 碼...</div>
                    </div>
                    <div class="qr-instructions">
                        <p><strong>步驟：</strong></p>
                        <ol>
                            <li>在手機上開啟 Self 應用</li>
                            <li>使用應用內的掃描功能掃描上方 QR 碼</li>
                            <li>按照應用提示完成身份驗證</li>
                            <li>驗證完成後返回此頁面</li>
                        </ol>
                    </div>
                </div>
            `;
            
            // 渲染 QR 碼
            const qrArea = document.getElementById('qr-code-area');
            if (qrResult.qrWrapper) {
                qrResult.qrWrapper.render(qrArea);
            } else {
                // 備用顯示
                qrArea.innerHTML = `
                    <div style="border: 2px dashed #ccc; padding: 20px; text-align: center; border-radius: 8px;">
                        <p><strong>Self 身份驗證</strong></p>
                        <p>請在 Self 應用中輸入以下連結：</p>
                        <textarea readonly style="width: 100%; height: 100px; margin: 10px 0; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">${qrResult.universalLink}</textarea>
                        <button onclick="navigator.clipboard.writeText('${qrResult.universalLink}')" class="btn btn-secondary">
                            複製連結
                        </button>
                    </div>
                `;
            }
            
        } catch (error) {
            console.error('顯示 QR 碼失敗:', error);
            throw error;
        }
    }
    
    /**
     * 進行 KYC 流程
     */
    async proceedToKYCProcess() {
        try {
            console.log('開始 KYC 流程...');
            
            // 檢查當前 KYC 狀態
            const kycStatus = await this.checkKYCStatus();
            
            if (kycStatus.isKYC) {
                this.showKYCSuccess(kycStatus);
            } else {
                this.showKYCPending();
            }
            
        } catch (error) {
            console.error('KYC 流程錯誤:', error);
            this.showKYCError(error);
        }
    }
    
    /**
     * 檢查 KYC 狀態
     */
    async checkKYCStatus() {
        try {
            if (!this.kycContract || !this.userAccount) {
                throw new Error('請先連接錢包');
            }
            
            const isKYC = await this.kycContract.isKYC(this.userAccount);
            const [isKYCed, expiry, isValid] = await this.kycContract.getKYCStatus(this.userAccount);
            const hasKYCRole = await this.kycContract.hasKYCRole(this.userAccount);
            const hasAdminRole = await this.kycContract.hasAdminRole(this.userAccount);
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
     * 顯示 KYC 成功狀態
     */
    showKYCSuccess(status) {
        const statusElement = document.getElementById('kyc-status');
        if (statusElement) {
            statusElement.innerHTML = `
                <div class="alert alert-success">
                    <h4>✅ KYC 驗證已完成</h4>
                    <p>您的地址：${status.address}</p>
                    <p>過期時間：${status.expiryDate.toLocaleString()}</p>
                    <p>狀態：${status.isValid ? '有效' : '已過期'}</p>
                </div>
            `;
        }
    }
    
    /**
     * 顯示 KYC 待處理狀態
     */
    showKYCPending() {
        const statusElement = document.getElementById('kyc-status');
        if (statusElement) {
            statusElement.innerHTML = `
                <div class="alert alert-info">
                    <h4>⏳ KYC 驗證待處理</h4>
                    <p>您的 Self 身份驗證已完成，但 KYC 狀態尚未更新。</p>
                    <p>請聯繫平台管理員完成 KYC 授權。</p>
                </div>
            `;
        }
    }
    
    /**
     * 顯示 KYC 錯誤
     */
    showKYCError(error) {
        const statusElement = document.getElementById('kyc-status');
        if (statusElement) {
            statusElement.innerHTML = `
                <div class="alert alert-error">
                    <h4>❌ KYC 檢查失敗</h4>
                    <p>錯誤：${error.message}</p>
                </div>
            `;
        }
    }
    
    /**
     * 更新 UI
     */
    async updateUI() {
        try {
            // 更新錢包連接狀態
            const walletStatus = document.getElementById('wallet-status');
            if (walletStatus) {
                if (this.userAccount) {
                    walletStatus.innerHTML = `
                        <div class="wallet-connected">
                            <p><strong>錢包已連接</strong></p>
                            <p>地址：${this.userAccount}</p>
                            <p>網路：Chain ID ${this.chainId}</p>
                        </div>
                    `;
                } else {
                    walletStatus.innerHTML = `
                        <div class="wallet-disconnected">
                            <p>請連接 MetaMask 錢包</p>
                        </div>
                    `;
                }
            }
            
            // 如果錢包已連接，檢查 KYC 狀態
            if (this.userAccount && this.kycContract) {
                const kycStatus = await this.checkKYCStatus();
                this.updateKYCStatusDisplay(kycStatus);
            }
            
        } catch (error) {
            console.error('更新 UI 失敗:', error);
        }
    }
    
    /**
     * 更新 KYC 狀態顯示
     */
    updateKYCStatusDisplay(status) {
        const kycStatus = document.getElementById('current-kyc-status');
        if (kycStatus) {
            kycStatus.innerHTML = `
                <div class="kyc-status-display">
                    <h4>目前 KYC 狀態</h4>
                    <p><strong>KYC 狀態：</strong> ${status.isKYC ? '✅ 已驗證' : '❌ 未驗證'}</p>
                    <p><strong>有效性：</strong> ${status.isValid ? '✅ 有效' : '❌ 無效/已過期'}</p>
                    ${status.isKYC ? `<p><strong>過期時間：</strong> ${status.expiryDate.toLocaleString()}</p>` : ''}
                    <p><strong>當前時間：</strong> ${status.currentDate.toLocaleString()}</p>
                </div>
            `;
        }
    }
    
    /**
     * 斷開連接
     */
    disconnect() {
        this.web3Provider = null;
        this.userAccount = null;
        this.kycContract = null;
        this.chainId = null;
        this.selfApp = null;
        this.universalLink = null;
        this.updateUI();
    }
}

// 全域實例
let selfKYC = null;

// 當頁面載入完成時初始化
document.addEventListener('DOMContentLoaded', function() {
    selfKYC = new SelfKYCVerificationV2();
    console.log('Self KYC 驗證系統 V2 已初始化');
});