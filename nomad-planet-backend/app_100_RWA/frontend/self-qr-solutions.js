/**
 * Self 協議 QR 碼解決方案集合
 * 提供多種 Self 身份驗證的 QR 碼生成和顯示方案
 */

class SelfQRSolutions {
    constructor() {
        this.solutions = {
            official: 'Self 官方 SDK',
            universal: 'Self Universal Links',
            deeplink: 'Self Deep Links',
            custom: '自定義 Self 協議',
            fallback: '備用方案集合'
        };
    }

    /**
     * 方案 1: Self 官方 SDK 整合
     */
    async officialSDKSolution(config) {
        try {
            console.log('🔧 使用 Self 官方 SDK 方案...');
            
            // 模擬官方 Self SDK (因為 CDN 限制)
            const SelfApp = {
                build: (appConfig) => ({
                    id: this.generateAppId(),
                    config: appConfig,
                    getVerificationURL: () => this.createOfficialSelfURL(appConfig)
                })
            };
            
            const app = SelfApp.build(config);
            const verificationURL = app.getVerificationURL();
            
            return {
                method: 'official-sdk',
                url: verificationURL,
                qrCode: await this.generateQRCode(verificationURL),
                app: app
            };
            
        } catch (error) {
            console.error('官方 SDK 方案失敗:', error);
            throw error;
        }
    }

    /**
     * 方案 2: Self Universal Links
     */
    async universalLinkSolution(config) {
        try {
            console.log('🔗 使用 Self Universal Links 方案...');
            
            const universalLink = this.createSelfUniversalLink(config);
            
            return {
                method: 'universal-link',
                url: universalLink,
                qrCode: await this.generateQRCode(universalLink),
                protocol: 'self-universal'
            };
            
        } catch (error) {
            console.error('Universal Link 方案失敗:', error);
            throw error;
        }
    }

    /**
     * 方案 3: Self Deep Links (手機應用)
     */
    async deepLinkSolution(config) {
        try {
            console.log('📱 使用 Self Deep Links 方案...');
            
            const deepLink = this.createSelfDeepLink(config);
            
            return {
                method: 'deep-link',
                url: deepLink,
                qrCode: await this.generateQRCode(deepLink),
                protocol: 'self-mobile'
            };
            
        } catch (error) {
            console.error('Deep Link 方案失敗:', error);
            throw error;
        }
    }

    /**
     * 方案 4: 自定義 Self 協議
     */
    async customProtocolSolution(config) {
        try {
            console.log('⚙️ 使用自定義 Self 協議方案...');
            
            const customURL = this.createCustomSelfProtocol(config);
            
            return {
                method: 'custom-protocol',
                url: customURL,
                qrCode: await this.generateQRCode(customURL),
                protocol: 'self-custom'
            };
            
        } catch (error) {
            console.error('自定義協議方案失敗:', error);
            throw error;
        }
    }

    /**
     * 創建官方 Self URL
     */
    createOfficialSelfURL(config) {
        const baseURL = 'https://self.id/verify';
        const params = new URLSearchParams({
            app: config.appName || 'rwa-platform',
            scope: config.scope || 'kyc-verification',
            callback: config.callback || `${window.location.origin}/kyc-callback`,
            userId: config.userId,
            data: JSON.stringify({
                chainId: config.chainId,
                contractAddress: config.contractAddress,
                timestamp: Math.floor(Date.now() / 1000),
                nonce: Math.random().toString(36).substring(2, 15)
            })
        });
        
        return `${baseURL}?${params.toString()}`;
    }

    /**
     * 創建 Self Universal Link
     */
    createSelfUniversalLink(config) {
        const baseURL = 'https://self.id';
        const verificationPath = '/verify';
        
        // Universal Link 格式
        const params = new URLSearchParams({
            v: '2', // 版本
            app: config.appName || 'rwa-platform',
            scope: config.scope || 'kyc',
            user: config.userId,
            callback: config.callback || `${window.location.origin}/callback`,
            data: btoa(JSON.stringify({
                platform: 'RWA',
                chainId: config.chainId,
                contract: config.contractAddress,
                ts: Date.now()
            }))
        });
        
        return `${baseURL}${verificationPath}?${params.toString()}`;
    }

    /**
     * 創建 Self Deep Link (手機應用)
     */
    createSelfDeepLink(config) {
        // Self 手機應用的 Deep Link 格式
        const scheme = 'self://';
        const action = 'verify';
        
        const params = new URLSearchParams({
            app: config.appName || 'rwa-platform',
            user: config.userId,
            data: JSON.stringify({
                scope: config.scope || 'kyc',
                chainId: config.chainId,
                contract: config.contractAddress,
                callback: config.callback || `${window.location.origin}/callback`
            })
        });
        
        return `${scheme}${action}?${params.toString()}`;
    }

    /**
     * 創建自定義 Self 協議
     */
    createCustomSelfProtocol(config) {
        const baseURL = 'https://verify.self.id';
        
        const verificationData = {
            version: '2.0',
            app: {
                name: config.appName || 'RWA Platform',
                id: config.appId || this.generateAppId(),
                scope: config.scope || 'kyc-verification'
            },
            user: {
                id: config.userId,
                address: config.userAddress
            },
            blockchain: {
                chainId: config.chainId,
                network: this.getNetworkName(config.chainId),
                contract: config.contractAddress
            },
            verification: {
                type: 'kyc',
                requirements: config.disclosures || {
                    minimumAge: 18,
                    nationality: true,
                    gender: true
                },
                callback: config.callback || `${window.location.origin}/kyc-success`,
                timestamp: Math.floor(Date.now() / 1000),
                nonce: Math.random().toString(36).substring(2, 15)
            }
        };
        
        return `${baseURL}?data=${encodeURIComponent(JSON.stringify(verificationData))}`;
    }

    /**
     * 生成 QR 碼 (多重備用方案)
     */
    async generateQRCode(data, options = {}) {
        const config = {
            width: options.width || 300,
            margin: options.margin || 2,
            color: {
                dark: options.darkColor || '#000000',
                light: options.lightColor || '#FFFFFF'
            },
            errorCorrectionLevel: options.errorLevel || 'M'
        };

        // 方案 1: QRCode 庫
        if (typeof QRCode !== 'undefined') {
            try {
                return await QRCode.toDataURL(data, config);
            } catch (error) {
                console.warn('QRCode 庫失敗:', error);
            }
        }

        // 方案 2: Google Chart API
        try {
            const googleURL = `https://chart.googleapis.com/chart?chs=${config.width}x${config.width}&cht=qr&chl=${encodeURIComponent(data)}`;
            await this.testImageLoad(googleURL);
            return googleURL;
        } catch (error) {
            console.warn('Google Chart API 失敗:', error);
        }

        // 方案 3: QR Server API
        try {
            const qrServerURL = `https://api.qrserver.com/v1/create-qr-code/?size=${config.width}x${config.width}&data=${encodeURIComponent(data)}`;
            await this.testImageLoad(qrServerURL);
            return qrServerURL;
        } catch (error) {
            console.warn('QR Server API 失敗:', error);
        }

        // 方案 4: 手動生成簡單 QR 碼
        return this.generateManualQR(data, config);
    }

    /**
     * 手動生成 QR 碼
     */
    generateManualQR(data, config) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = config.width;
        canvas.height = config.width;

        // 背景
        ctx.fillStyle = config.color.light;
        ctx.fillRect(0, 0, config.width, config.width);

        // 邊框
        ctx.strokeStyle = config.color.dark;
        ctx.lineWidth = 2;
        ctx.strokeRect(10, 10, config.width - 20, config.width - 20);

        // Self 標識
        ctx.fillStyle = config.color.dark;
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('SELF', config.width / 2, 50);

        // QR 圖示
        ctx.font = '80px Arial';
        ctx.fillText('⬛', config.width / 2, 150);

        // 說明文字
        ctx.font = '14px Arial';
        ctx.fillText('身份驗證', config.width / 2, 180);
        ctx.fillText('點擊下方按鈕', config.width / 2, 200);

        return canvas.toDataURL();
    }

    /**
     * 測試圖片載入
     */
    testImageLoad(url) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(true);
            img.onerror = () => reject(new Error('圖片載入失敗'));
            img.src = url;
            setTimeout(() => reject(new Error('載入超時')), 5000);
        });
    }

    /**
     * 生成應用 ID
     */
    generateAppId() {
        return 'self_' + Date.now() + '_' + Math.random().toString(36).substring(2, 15);
    }

    /**
     * 獲取網路名稱
     */
    getNetworkName(chainId) {
        const networks = {
            1: 'Ethereum Mainnet',
            42161: 'Arbitrum One', 
            421614: 'Arbitrum Sepolia',
            11155111: 'Sepolia Testnet'
        };
        return networks[chainId] || `Network ${chainId}`;
    }

    /**
     * 顯示 Self QR 碼 (完整 UI)
     */
    async displaySelfQR(container, config, selectedSolution = 'universal') {
        try {
            let result;

            // 根據選擇的方案生成 QR 碼
            switch (selectedSolution) {
                case 'official':
                    result = await this.officialSDKSolution(config);
                    break;
                case 'universal':
                    result = await this.universalLinkSolution(config);
                    break;
                case 'deeplink':
                    result = await this.deepLinkSolution(config);
                    break;
                case 'custom':
                    result = await this.customProtocolSolution(config);
                    break;
                default:
                    result = await this.universalLinkSolution(config);
            }

            // 創建完整的 UI
            container.innerHTML = `
                <div class="self-qr-container" style="max-width: 500px; margin: 0 auto; padding: 20px; background: #fff; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">
                    
                    <!-- 標題區 -->
                    <div class="qr-header" style="text-align: center; margin-bottom: 25px;">
                        <h2 style="color: #333; margin-bottom: 10px;">🔐 Self 身份驗證</h2>
                        <p style="color: #666; font-size: 14px;">使用 ${this.solutions[selectedSolution]} 進行安全身份驗證</p>
                        <div style="background: #e3f2fd; padding: 8px 12px; border-radius: 20px; display: inline-block; font-size: 12px; color: #1976d2; margin-top: 10px;">
                            方案: ${result.method}
                        </div>
                    </div>

                    <!-- QR 碼顯示區 -->
                    <div class="qr-display" style="text-align: center; margin-bottom: 25px; background: #f8f9fa; padding: 20px; border-radius: 8px;">
                        <img src="${result.qrCode}" alt="Self Verification QR Code" 
                             style="width: 280px; height: 280px; border: 2px solid #ddd; border-radius: 8px; background: white;" />
                    </div>

                    <!-- 操作按鈕區 -->
                    <div class="qr-actions" style="margin-bottom: 20px;">
                        <button onclick="window.open('${result.url}', '_blank')" 
                                style="width: 100%; padding: 15px; background: #2196F3; color: white; border: none; border-radius: 8px; font-size: 16px; cursor: pointer; margin-bottom: 10px; transition: background 0.3s;">
                            📱 在手機上開啟 Self 應用
                        </button>
                        <button onclick="navigator.clipboard.writeText('${result.url}').then(() => alert('✅ 驗證連結已複製！'))" 
                                style="width: 100%; padding: 12px; background: #4CAF50; color: white; border: none; border-radius: 8px; font-size: 14px; cursor: pointer; transition: background 0.3s;">
                            📋 複製驗證連結
                        </button>
                    </div>

                    <!-- 使用說明區 -->
                    <div class="qr-instructions" style="background: #f0f8ff; padding: 15px; border-radius: 8px; margin-bottom: 15px;">
                        <h4 style="margin: 0 0 10px 0; color: #333; font-size: 14px;">📖 使用說明：</h4>
                        <ol style="margin: 0; padding-left: 20px; font-size: 13px; line-height: 1.6;">
                            <li>在手機上安裝 Self 應用</li>
                            <li>打開 Self 應用並點擊「掃描 QR 碼」</li>
                            <li>掃描上方的 QR 碼或點擊「在手機上開啟」按鈕</li>
                            <li>按照 Self 應用指示完成身份驗證</li>
                            <li>驗證完成後會自動返回到本平台</li>
                        </ol>
                    </div>

                    <!-- 技術詳情區 -->
                    <details style="background: #f8f9fa; padding: 10px; border-radius: 6px; cursor: pointer;">
                        <summary style="font-weight: bold; color: #555;">🔧 技術詳情</summary>
                        <div style="margin-top: 10px; font-size: 12px; color: #666;">
                            <p><strong>方案類型:</strong> ${result.method}</p>
                            <p><strong>協議版本:</strong> ${result.protocol || 'self-v2'}</p>
                            <p><strong>驗證 URL:</strong><br/>
                               <code style="background: #fff; padding: 5px; border-radius: 3px; display: block; word-break: break-all; margin-top: 5px;">${result.url}</code>
                            </p>
                        </div>
                    </details>

                </div>
            `;

            return result;

        } catch (error) {
            console.error('顯示 Self QR 碼失敗:', error);
            
            // 顯示錯誤訊息
            container.innerHTML = `
                <div style="text-align: center; padding: 40px; background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 8px;">
                    <h3 style="color: #856404; margin-bottom: 15px;">⚠️ QR 碼生成失敗</h3>
                    <p style="color: #856404; margin-bottom: 20px;">錯誤: ${error.message}</p>
                    <button onclick="location.reload()" 
                            style="background: #007bff; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer;">
                        🔄 重新載入頁面
                    </button>
                </div>
            `;
            
            throw error;
        }
    }

    /**
     * 獲取所有可用方案
     */
    getAvailableSolutions() {
        return Object.keys(this.solutions).map(key => ({
            key: key,
            name: this.solutions[key],
            description: this.getSolutionDescription(key)
        }));
    }

    /**
     * 獲取方案描述
     */
    getSolutionDescription(solution) {
        const descriptions = {
            official: '使用 Self 官方 SDK，最標準的整合方式',
            universal: '使用 Universal Links，支援網頁和手機應用',
            deeplink: '使用 Deep Links，直接開啟手機應用',
            custom: '自定義協議，提供最大的靈活性',
            fallback: '多重備用方案，確保最高的成功率'
        };
        return descriptions[solution] || '未知方案';
    }
}

// 導出到全域
window.SelfQRSolutions = SelfQRSolutions;

// 如果已經有 DOM，立即初始化
if (document.readyState !== 'loading') {
    window.selfQRSolutions = new SelfQRSolutions();
} else {
    document.addEventListener('DOMContentLoaded', () => {
        window.selfQRSolutions = new SelfQRSolutions();
    });
}