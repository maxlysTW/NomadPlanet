# RWA 平台啟動腳本
# 整合版本 - 自動檢查環境並啟動平台

param(
    [Parameter(Mandatory=$false)]
    [ValidateSet("platform", "check", "deploy")]
    [string]$Action = "platform"
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  🚀 RWA 碎片化平台啟動器" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

switch ($Action) {
    "check" {
        Write-Host "📋 檢查環境配置..." -ForegroundColor Yellow
        Write-Host ""
        
        $allGood = $true
        
        # 檢查 .env 文件
        if (-not (Test-Path ".env")) {
            Write-Host "❌ 未找到 .env 文件" -ForegroundColor Red
            Write-Host "`n請創建 .env 文件並添加以下內容：`n" -ForegroundColor Yellow
            Write-Host "ARBITRUM_SEPOLIA_RPC_URL=https://sepolia-rollup.arbitrum.io/rpc" -ForegroundColor Gray
            Write-Host "PRIVATE_KEY=your_private_key_here_without_0x" -ForegroundColor Gray
            Write-Host "ARBISCAN_API_KEY=your_arbiscan_api_key (可選)`n" -ForegroundColor Gray
            $allGood = $false
        } else {
            Write-Host "✅ .env 文件已找到" -ForegroundColor Green
        }
        
        # 檢查 Node.js
        $nodeVersion = node --version 2>$null
        if ($nodeVersion) {
            Write-Host "✅ Node.js: $nodeVersion" -ForegroundColor Green
        } else {
            Write-Host "❌ 未安裝 Node.js" -ForegroundColor Red
            $allGood = $false
        }
        
        # 檢查依賴
        if (Test-Path "node_modules") {
            Write-Host "✅ 依賴已安裝" -ForegroundColor Green
        } else {
            Write-Host "❌ 未安裝依賴，請運行: npm install" -ForegroundColor Red
            $allGood = $false
        }
        
        # 檢查合約文件
        if (Test-Path "contracts/v2") {
            Write-Host "✅ 合約文件存在" -ForegroundColor Green
        } else {
            Write-Host "❌ 缺少合約文件" -ForegroundColor Red
            $allGood = $false
        }
        
        # 檢查前端文件
        if (Test-Path "frontend/index.html") {
            Write-Host "✅ 前端文件存在" -ForegroundColor Green
        } else {
            Write-Host "❌ 缺少前端文件" -ForegroundColor Red
            $allGood = $false
        }
        
        Write-Host ""
        Write-Host "========================================" -ForegroundColor Cyan
        if ($allGood) {
            Write-Host "✅ 環境配置完成！" -ForegroundColor Green
        } else {
            Write-Host "❌ 環境配置未完成" -ForegroundColor Red
        }
        Write-Host "========================================" -ForegroundColor Cyan
        Write-Host ""
    }
    
    "deploy" {
        Write-Host "🚀 部署到 Arbitrum Sepolia..." -ForegroundColor Yellow
        Write-Host ""
        
        # 檢查環境
        if (-not (Test-Path ".env")) {
            Write-Host "❌ 錯誤: .env 文件不存在" -ForegroundColor Red
            Write-Host "請先運行: .\啟動平台.ps1 -Action check" -ForegroundColor Yellow
            exit 1
        }
        
        # 編譯合約
        Write-Host "📋 編譯合約..." -ForegroundColor Yellow
        npx hardhat compile
        
        if ($LASTEXITCODE -ne 0) {
            Write-Host "❌ 編譯失敗" -ForegroundColor Red
            exit 1
        }
        
        Write-Host "✅ 編譯完成`n" -ForegroundColor Green
        
        # 確認部署
        Write-Host "⚠️  即將部署到 Arbitrum Sepolia 測試網" -ForegroundColor Yellow
        Write-Host ""
        $confirm = Read-Host "確定要繼續嗎？ (yes/no)"
        if ($confirm -ne "yes") {
            Write-Host "❌ 部署已取消" -ForegroundColor Red
            exit 1
        }
        
        # 部署
        Write-Host "`n🚀 開始部署..." -ForegroundColor Yellow
        npx hardhat run scripts/v2/01_deploy_v2_system.ts --network arbitrumSepolia
        
        if ($LASTEXITCODE -ne 0) {
            Write-Host "`n❌ 部署失敗" -ForegroundColor Red
            exit 1
        }
        
        Write-Host "`n✅ 部署完成！" -ForegroundColor Green
        Write-Host "請查看 deployments/ 目錄下的部署記錄" -ForegroundColor Yellow
    }
    
    "platform" {
        # 檢查環境
        Write-Host "📋 啟動前檢查..." -ForegroundColor Yellow
        Write-Host ""
        
        # 檢查 Node.js
        Write-Host "   檢查 Node.js..." -NoNewline
        try {
            $nodeVersion = node --version 2>$null
            Write-Host " ✅ $nodeVersion" -ForegroundColor Green
        } catch {
            Write-Host " ❌ 未安裝" -ForegroundColor Red
            Write-Host "`n請先安裝 Node.js: https://nodejs.org/" -ForegroundColor Yellow
            exit 1
        }
        
        # 檢查依賴
        Write-Host "   檢查專案依賴..." -NoNewline
        if (Test-Path "node_modules") {
            Write-Host " ✅" -ForegroundColor Green
        } else {
            Write-Host " ⚠️  未找到" -ForegroundColor Yellow
            Write-Host "`n   正在安裝依賴..." -ForegroundColor Yellow
            npm install | Out-Null
            if ($LASTEXITCODE -eq 0) {
                Write-Host "   ✅ 依賴安裝完成" -ForegroundColor Green
            } else {
                Write-Host "   ❌ 安裝失敗" -ForegroundColor Red
                exit 1
            }
        }
        
        # 檢查是否在正確的目錄
        if (-not (Test-Path "frontend\index.html")) {
            Write-Host "❌ 錯誤：請在專案根目錄執行此腳本" -ForegroundColor Red
            Write-Host "   當前目錄：$(Get-Location)" -ForegroundColor Yellow
            exit 1
        }
        
        Write-Host ""
        Write-Host "========================================" -ForegroundColor Cyan
        Write-Host "  🚀 啟動選項" -ForegroundColor Cyan
        Write-Host "========================================" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "請選擇啟動方式：" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "  1️⃣  啟動前端平台" -ForegroundColor White
        Write-Host "     （需要已部署的合約）" -ForegroundColor Gray
        Write-Host ""
        Write-Host "  2️⃣  啟動前端 + 編譯合約" -ForegroundColor White
        Write-Host "     （先編譯，再啟動）" -ForegroundColor Gray
        Write-Host ""
        Write-Host "  3️⃣  查看部署指南" -ForegroundColor White
        Write-Host ""
        
        $choice = Read-Host "請輸入選項 (1/2/3)"
        
        switch ($choice) {
            "1" {
                Write-Host "`n🌐 啟動前端平台..." -ForegroundColor Cyan
                Write-Host ""
                Write-Host "========================================" -ForegroundColor Green
                Write-Host "  ✅ 前端啟動中..." -ForegroundColor Green
                Write-Host "========================================" -ForegroundColor Green
                Write-Host ""
                Write-Host "🌐 訪問地址：" -ForegroundColor Cyan
                Write-Host "   http://localhost:8080/index.html" -ForegroundColor White
                Write-Host ""
                Write-Host "📝 可用頁面：" -ForegroundColor Yellow
                Write-Host "   - 主入口: http://localhost:8080/index.html" -ForegroundColor White
                Write-Host "   - 管理者: http://localhost:8080/admin-platform.html" -ForegroundColor White
                Write-Host "   - 投資者: http://localhost:8080/investor-platform.html" -ForegroundColor White
                Write-Host "   - 簡化管理: http://localhost:8080/admin-platform-simple.html" -ForegroundColor White
                Write-Host ""
                Write-Host "⚠️  按 Ctrl+C 停止服務" -ForegroundColor Yellow
                Write-Host ""
                
                Set-Location frontend
                npx http-server -p 8080 --cors
            }
            
            "2" {
                Write-Host "`n✨ 編譯合約並啟動..." -ForegroundColor Cyan
                Write-Host ""
                
                # 編譯合約
                Write-Host "🔹 步驟 1/2: 編譯合約..." -ForegroundColor Yellow
                npx hardhat compile
                
                if ($LASTEXITCODE -ne 0) {
                    Write-Host "❌ 合約編譯失敗" -ForegroundColor Red
                    exit 1
                }
                
                Write-Host "   ✅ 編譯完成" -ForegroundColor Green
                
                # 啟動前端
                Write-Host "`n🔹 步驟 2/2: 啟動前端..." -ForegroundColor Yellow
                Write-Host ""
                Write-Host "========================================" -ForegroundColor Green
                Write-Host "  ✅ 前端啟動中..." -ForegroundColor Green
                Write-Host "========================================" -ForegroundColor Green
                Write-Host ""
                Write-Host "🌐 訪問地址：" -ForegroundColor Cyan
                Write-Host "   http://localhost:8080/index.html" -ForegroundColor White
                Write-Host ""
                Write-Host "⚠️  按 Ctrl+C 停止服務" -ForegroundColor Yellow
                Write-Host ""
                
                Set-Location frontend
                npx http-server -p 8080 --cors
            }
            
            "3" {
                Write-Host "`n📚 開啟部署指南..." -ForegroundColor Cyan
                if (Test-Path "部署與啟動指南.md") {
                    Start-Process "部署與啟動指南.md"
                    Write-Host "   ✅ 部署指南已開啟" -ForegroundColor Green
                } else {
                    Write-Host "   ❌ 未找到部署指南文件" -ForegroundColor Red
                }
            }
            
            default {
                Write-Host "`n❌ 無效的選項" -ForegroundColor Red
                exit 1
            }
        }
    }
}

Write-Host ""

