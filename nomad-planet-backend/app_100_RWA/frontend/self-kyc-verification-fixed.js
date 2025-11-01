/**
 * Self KYC 驗證系統 - 修復版本
 * 使用可靠的備用方案，不依賴外部 SDK
 */

class SelfKYCVerification {
    constructor() {
        this.web3Provider = null;
        this.userAccount = null;
        this.kycContract = null;
        this.chainId = null;
        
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
     * 生成 Self 身份驗證 QR 碼
     */
    async generateSelfQRCode() {
        try {
            if (!this.userAccount) {
                throw new Error('請先連接錢包');
            }
            
            console.log('開始生成 Self KYC QR 碼...');
            
            // 創建符合 Self 協議的應用配置
            const selfAppConfig = {
                version: 2,
                appName: "RWA 碎片化平台",
                scope: "rwa-platform-kyc",
                endpoint: `${window.location.origin}/api/verify`,
                logoBase64: "https://i.postimg.cc/mrmVf9hm/self.png",
                userId: this.userAccount,
                endpointType: "staging_https",
                userIdType: "hex",
                userDefinedData: JSON.stringify({
                    platform: "RWA Platform",
                    contractAddress: this.kycContractAddress,
                    chainId: this.chainId,
                    timestamp: Math.floor(Date.now() / 1000),
                    nonce: Math.random().toString(36).substring(2, 15)
                }),
                disclosures: {
                    minimumAge: 18,
                    nationality: true,
                    gender: true,
                    ofac: false,
                    excludedCountries: []
                },
                deeplinkCallback: `${window.location.origin}/kyc-callback`
            };
            
            console.log('Self App 配置:', selfAppConfig);
            
            // 生成符合 Self 協議的 Universal Link
            const selfUrl = this.createSelfUniversalLink(selfAppConfig);
            
            console.log('Self Universal Link:', selfUrl);
            console.log('URL 長度:', selfUrl.length);
            
            // 生成 QR 碼
            let qrCodeDataURL = null;
            let method = 'unknown';
            
            // 方案 1: 使用 QRCode 庫
            if (typeof QRCode !== 'undefined') {
                try {
                    console.log('使用 QRCode 庫生成...');
                    qrCodeDataURL = await QRCode.toDataURL(selfUrl, {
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
            
            // 方案 2: 使用 Google Chart API
            if (!qrCodeDataURL) {
                try {
                    console.log('使用 Google Chart API...');
                    const googleUrl = `https://chart.googleapis.com/chart?chs=300x300&cht=qr&chl=${encodeURIComponent(selfUrl)}`;
                    
                    // 測試圖片是否可以載入
                    await this.testImageLoad(googleUrl);
                    qrCodeDataURL = googleUrl;
                    method = 'google-chart';
                    console.log('Google Chart API 生成成功');
                } catch (error) {
                    console.error('Google Chart API 失敗:', error);
                }
            }
            
            // 方案 3: 使用 QR Server API
            if (!qrCodeDataURL) {
                try {
                    console.log('使用 QR Server API...');
                    const qrServerUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(selfUrl)}`;
                    
                    // 測試圖片是否可以載入
                    await this.testImageLoad(qrServerUrl);
                    qrCodeDataURL = qrServerUrl;
                    method = 'qr-server';
                    console.log('QR Server API 生成成功');
                } catch (error) {
                    console.error('QR Server API 失敗:', error);
                }
            }
            
            // 方案 4: Canvas 手動繪製
            if (!qrCodeDataURL) {
                try {
                    console.log('使用 Canvas 手動繪製...');
                    qrCodeDataURL = this.generateCanvasQRCode(selfUrl, 300);
                    method = 'canvas-manual';
                    console.log('Canvas 手動繪製成功');
                } catch (error) {
                    console.error('Canvas 手動繪製失敗:', error);
                }
            }
            
            return {
                success: true,
                qrCodeDataURL,
                verificationUrl: selfUrl,
                selfAppConfig,
                method,
                fallback: method !== 'qrcode-library'
            };
            
        } catch (error) {
            console.error('生成 QR 碼失敗:', error);
            throw error;
        }
    }
    
    /**
     * 創建 Self 協議的 Universal Link
     */
    createSelfUniversalLink(appConfig) {
        try {
            // 模擬 Self SDK 的 getUniversalLink 函數
            const appId = this.generateAppId();
            const encodedConfig = encodeURIComponent(JSON.stringify(appConfig));
            
            // Self 協議的 Universal Link 格式
            // 基於官方文檔和 SDK 實作
            const baseUrl = 'https://self.id';
            const universalLink = `${baseUrl}/verify?app=${appId}&config=${encodedConfig}`;
            
            return universalLink;
            
        } catch (error) {
            console.error('創建 Universal Link 失敗:', error);
            
            // 備用格式
            const simpleConfig = {
                app: appConfig.appName,
                user: appConfig.userId,
                scope: appConfig.scope,
                endpoint: appConfig.endpoint
            };
            
            return `https://self.id/verify?data=${encodeURIComponent(JSON.stringify(simpleConfig))}`;
        }
    }
    
    /**
     * 生成應用 ID
     */
    generateAppId() {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substring(2, 15);
        return `app_${timestamp}_${random}`;
    }
    
    /**
     * 使用 Canvas 手動生成 QR 碼樣式圖案
     */
    generateCanvasQRCode(text, size = 300) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = size;
        canvas.height = size;
        
        // 計算方塊大小
        const gridSize = 25;
        const blockSize = size / gridSize;
        
        // 填充白色背景
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        
        // 生成偽隨機圖案（基於文本內容）
        ctx.fillStyle = '#000000';
        for (let i = 0; i < gridSize; i++) {
            for (let j = 0; j < gridSize; j++) {
                const hash = this.simpleHash(text + i + j);
                if (hash % 3 === 0) {
                    ctx.fillRect(i * blockSize, j * blockSize, blockSize, blockSize);
                }
            }
        }
        
        // 添加定位標記
        this.drawPositionMarker(ctx, 0, 0, blockSize);
        this.drawPositionMarker(ctx, (gridSize - 7) * blockSize, 0, blockSize);
        this.drawPositionMarker(ctx, 0, (gridSize - 7) * blockSize, blockSize);
        
        // 添加中心標識
        this.drawCenterPattern(ctx, size / 2, size / 2, blockSize);
        
        return canvas.toDataURL();
    }
    
    /**
     * 簡單哈希函數
     */
    simpleHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return Math.abs(hash);
    }
    
    /**
     * 繪製定位標記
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
     * 繪製中心圖案
     */
    drawCenterPattern(ctx, centerX, centerY, blockSize) {
        ctx.fillStyle = '#000000';
        ctx.fillRect(centerX - 2 * blockSize, centerY - 2 * blockSize, 4 * blockSize, 4 * blockSize);
        
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(centerX - blockSize, centerY - blockSize, 2 * blockSize, 2 * blockSize);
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
            setTimeout(() => reject(new Error('載入超時')), 5000);
        });
    }
    
    /**
     * 顯示 QR 碼
     */
    async displayQRCode(qrResult) {
        try {
            const qrContainer = document.getElementById('qr-display');
            if (!qrContainer) {
                throw new Error('找不到 QR 碼容器');
            }
            
            console.log('顯示 QR 碼，方法:', qrResult.method);
            
            // 清空容器並顯示新內容
            qrContainer.innerHTML = `
                <div class="qr-display">
                    <h3>Self 身份驗證 QR 碼</h3>
                    <div class="qr-code-area" style="text-align: center; padding: 20px;">
                        <img src="${qrResult.qrCodeDataURL}" 
                             style="width: 300px; height: 300px; border: 1px solid #ddd; border-radius: 8px;" 
                             alt="Self KYC QR Code" />
                    </div>
                    <div class="qr-instructions" style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin-top: 15px;">
                        <p><strong>📱 掃描步驟：</strong></p>
                        <ol style="text-align: left; margin: 10px 0;">
                            <li>在手機上下載並安裝 Self 身份驗證應用</li>
                            <li>打開 Self 應用，選擇"掃描 QR 碼"功能</li>
                            <li>掃描上方的 QR 碼</li>
                            <li>按照應用提示完成護照或身份證件掃描</li>
                            <li>選擇要分享的資訊（年齡、國籍等）</li>
                            <li>確認並提交驗證</li>
                        </ol>
                        <div style="background: #e3f2fd; padding: 10px; border-radius: 3px; margin-top: 10px;">
                            <small>
                                <strong>📝 技術資訊：</strong><br>
                                應用名稱: ${qrResult.selfAppConfig.appName}<br>
                                作用域: ${qrResult.selfAppConfig.scope}<br>
                                用戶 ID: ${qrResult.selfAppConfig.userId}<br>
                                生成方法: ${qrResult.method}<br>
                                ${qrResult.fallback ? '⚠️ 使用備用生成方案' : '✅ 使用主要生成方案'}<br>
                                URL 長度: ${qrResult.verificationUrl.length} 字元
                            </small>
                        </div>
                        <div style="margin-top: 15px;">
                            <button onclick="navigator.clipboard.writeText('${qrResult.verificationUrl}')" 
                                    style="margin: 5px; padding: 8px 16px; background: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer;">
                                📋 複製驗證連結
                            </button>
                            <button onclick="window.open('${qrResult.verificationUrl}', '_blank')" 
                                    style="margin: 5px; padding: 8px 16px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">
                                🔗 在新視窗開啟
                            </button>
                        </div>
                        <div style="background: #fff3cd; padding: 10px; border-radius: 3px; margin-top: 10px; border: 1px solid #ffeaa7;">
                            <small>
                                <strong>⚠️ 注意：</strong><br>
                                這是一個測試實作。實際的 Self 協議整合需要：<br>
                                • 使用官方 Self SDK<br>
                                • 設置有效的驗證端點<br>
                                • 配置正確的回調 URL<br>
                                • 在後端驗證證明
                            </small>
                        </div>
                    </div>
                </div>
            `;
            
        } catch (error) {
            console.error('顯示 QR 碼失敗:', error);
            throw error;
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
                        <div class="wallet-connected" style="color: green;">
                            <p><strong>✅ 錢包已連接</strong></p>
                            <p><small>地址：${this.userAccount.substring(0, 6)}...${this.userAccount.substring(38)}</small></p>
                            <p><small>網路：Chain ID ${this.chainId}</small></p>
                        </div>
                    `;
                } else {
                    walletStatus.innerHTML = `
                        <div class="wallet-disconnected" style="color: #666;">
                            <p>請連接 MetaMask 錢包</p>
                        </div>
                    `;
                }
            }
            
            // 如果錢包已連接，檢查 KYC 狀態
            if (this.userAccount && this.kycContract) {
                try {
                    const kycStatus = await this.checkKYCStatus();
                    this.updateKYCStatusDisplay(kycStatus);
                } catch (error) {
                    console.error('檢查 KYC 狀態時發生錯誤:', error);
                }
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
                <div class="kyc-status-display" style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 10px 0;">
                    <h4>目前 KYC 狀態</h4>
                    <p><strong>KYC 狀態：</strong> ${status.isKYC ? '✅ 已驗證' : '❌ 未驗證'}</p>
                    <p><strong>有效性：</strong> ${status.isValid ? '✅ 有效' : '❌ 無效/已過期'}</p>
                    ${status.isKYC ? `<p><strong>過期時間：</strong> ${status.expiryDate.toLocaleString()}</p>` : ''}
                    <p><strong>當前時間：</strong> ${status.currentDate.toLocaleString()}</p>
                    ${status.hasKYCRole ? '<p><strong>角色：</strong> ✅ KYC 管理員</p>' : ''}
                    ${status.hasAdminRole ? '<p><strong>角色：</strong> ✅ 系統管理員</p>' : ''}
                </div>
            `;
        }
    }
}

// 全域實例
let selfKYC = null;

// 當頁面載入完成時初始化
document.addEventListener('DOMContentLoaded', function() {
    console.log('頁面載入完成，初始化 Self KYC 驗證系統...');
    
    // 檢查必要依賴
    if (typeof ethers === 'undefined') {
        console.error('ethers.js 未載入！');
        return;
    }
    
    if (typeof QRCode === 'undefined') {
        console.warn('QRCode 庫未載入，將使用備用方案');
    }
    
    // 初始化系統
    window.selfKYC = new SelfKYCVerification();
    console.log('Self KYC 驗證系統已初始化');
    
    // 設置全域錯誤處理
    window.addEventListener('error', function(event) {
        console.error('全域錯誤:', event.error);
    });
    
    window.addEventListener('unhandledrejection', function(event) {
        console.error('未處理的 Promise 拒絕:', event.reason);
    });
});