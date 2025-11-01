// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Strings.sol";
import "./VaultFactory.sol";
import "./AssetRegistry721.sol";

// Treasury interface
interface ITreasury {
    function receiveAssetSaleRevenue(uint8 assetType, string calldata reason) external payable;
}

/**
 * @title FixedPriceFractionSale
 * @dev 固定價格碎片銷售合約
 * 
 * 功能：
 * - 固定價格銷售碎片
 * - 支持 ETH 和 ERC20 支付
 * - 從擁有者轉移碎片代幣給買家
 * - 收款即刻轉入 Treasury
 * - 每錢包購買上限控制
 */
contract FixedPriceFractionSale is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;
    
    // VaultFactory 合約
    VaultFactory public vaultFactory;
    
    // Treasury 合約
    address public treasury;
    
    // 銷售信息結構
    struct Sale {
        address vault;
        address fractionToken;
        address payToken;         // address(0) 表示 ETH
        address treasury;
        uint256 pricePerFraction; // 每份價格（Wei）
        uint256 start;
        uint256 end;
        uint256 cap;              // 總銷量上限（份）
        uint256 sold;             // 已售數量（份）
        uint256 maxPerWallet;     // 每錢包上限（份）
        bool active;
    }
    
    // 銷售記錄
    mapping(uint256 => Sale) public sales;
    
    // 用戶購買記錄
    mapping(uint256 => mapping(address => uint256)) public purchased;
    
    // 事件
    event SaleStarted(
        uint256 indexed tokenId,
        address indexed vault,
        address indexed fractionToken,
        uint256 pricePerFraction,
        uint256 cap,
        uint256 maxPerWallet,
        uint256 start,
        uint256 end
    );
    
    event FractionBought(
        uint256 indexed tokenId,
        address indexed buyer,
        uint256 amount,
        uint256 totalPaid,
        uint256 purchasedAmount
    );
    
    event SalePaused(uint256 indexed tokenId, bool paused);
    
    event TreasuryUpdated(address indexed oldTreasury, address indexed newTreasury);
    
    /**
     * @dev 構造函數
     * @param vaultFactory_ VaultFactory 合約地址
     * @param treasury_ Treasury 合約地址
     */
    constructor(address vaultFactory_, address treasury_) Ownable(msg.sender) {
        require(vaultFactory_ != address(0), "Invalid VaultFactory");
        require(treasury_ != address(0), "Invalid Treasury");
        
        vaultFactory = VaultFactory(vaultFactory_);
        treasury = treasury_;
    }
    
    /**
     * @dev 更新 Treasury 地址
     */
    function setTreasury(address treasury_) external onlyOwner {
        require(treasury_ != address(0), "Invalid Treasury");
        address oldTreasury = treasury;
        treasury = treasury_;
        emit TreasuryUpdated(oldTreasury, treasury_);
    }
    
    /**
     * @dev 根據 tokenId 判斷資產類型
     * @param tokenId NFT ID
     * @return assetType 0=SCMH, 1=LAND
     */
    function _getAssetType(uint256 tokenId) internal view returns (uint8) {
        // 從 VaultFactory 獲取 AssetRegistry721
        AssetRegistry721 registry = vaultFactory.registry();
        
        // 讀取資產資訊
        AssetRegistry721.AssetInfo memory assetInfo = registry.getAssetInfo(tokenId);
        
        // 計算 LAND 的哈希值
        bytes32 landHash = keccak256(abi.encodePacked("LAND"));
        
        // 判斷類型：0=SCMH (HOUSE), 1=LAND
        return (assetInfo.assetType == landHash) ? 1 : 0;
    }
    
    /**
     * @dev 開始銷售
     * @param tokenId NFT Token ID
     * @param vault Vault 地址
     * @param payToken 支付代幣地址（address(0) 表示 ETH）
     * @param pricePerFraction 每份價格（Wei）
     * @param cap 總銷量上限（份）
     * @param maxPerWallet 每錢包上限（份）
     * @param start 開始時間
     * @param end 結束時間
     */
    function startSale(
        uint256 tokenId,
        address vault,
        address payToken,
        uint256 pricePerFraction,
        uint256 cap,
        uint256 maxPerWallet,
        uint256 start,
        uint256 end
    ) external onlyOwner {
        require(vault != address(0), "Invalid vault");
        require(pricePerFraction > 0, "Invalid price");
        require(cap > 0, "Invalid cap");
        require(start < end, "Invalid time range");
        require(start >= block.timestamp || start == 0, "Start time must be in future");
        
        // 獲取 Vault 和 FractionToken 地址
        address vaultAddr = vaultFactory.vaults(tokenId);
        address fractionTokenAddr = vaultFactory.fractionTokens(tokenId);
        
        require(vaultAddr == vault, "Vault mismatch");
        require(fractionTokenAddr != address(0), "Not fractionalized");
        
        // 檢查代幣總供應量
        uint256 totalSupply = IERC20(fractionTokenAddr).totalSupply();
        uint256 totalFractions = totalSupply / 10**18;
        require(totalFractions > 0, "No fractions available");
        require(cap <= totalFractions, "Cap exceeds total fractions");
        
        // 設置銷售信息
        sales[tokenId] = Sale({
            vault: vault,
            fractionToken: fractionTokenAddr,
            payToken: payToken,
            treasury: treasury,
            pricePerFraction: pricePerFraction,
            start: start > 0 ? start : block.timestamp,
            end: end,
            cap: cap,
            sold: 0,
            maxPerWallet: maxPerWallet,
            active: true
        });
        
        emit SaleStarted(
            tokenId,
            vault,
            fractionTokenAddr,
            pricePerFraction,
            cap,
            maxPerWallet,
            start > 0 ? start : block.timestamp,
            end
        );
    }
    
    /**
     * @dev 購買指定數量的碎片
     * @param tokenId NFT Token ID
     * @param amount 購買數量（份）
     * @param maxPay 最大支付金額（防止滑點）
     */
    function buyExact(
        uint256 tokenId,
        uint256 amount,
        uint256 maxPay
    ) external payable nonReentrant {
        require(amount > 0, "Amount must be > 0");
        
        Sale storage sale = sales[tokenId];
        require(sale.active, "Sale not active");
        require(block.timestamp >= sale.start, "Sale not started");
        require(block.timestamp <= sale.end, "Sale ended");
        require(sale.sold + amount <= sale.cap, "Exceeds cap");
        
        // 檢查每錢包上限
        uint256 userPurchased = purchased[tokenId][msg.sender];
        require(userPurchased + amount <= sale.maxPerWallet, "Exceeds wallet limit");
        
        // 計算支付金額
        uint256 totalPay = amount * sale.pricePerFraction;
        require(totalPay <= maxPay, "Slippage exceeded");
        
        // 處理支付
        if (sale.payToken == address(0)) {
            // ETH 支付
            require(msg.value >= totalPay, "Insufficient ETH");
            
            // 呼叫 Treasury 的資產銷售專用入口
            if (totalPay > 0) {
                // 判斷資產類型
                uint8 assetType = _getAssetType(tokenId);
                
                // 使用接口調用以確保正確編碼
                ITreasury(sale.treasury).receiveAssetSaleRevenue{value: totalPay}(
                    assetType,
                    string(abi.encodePacked("Fraction sale for token #", Strings.toString(tokenId)))
                );
            }
            
            // 退還多餘的 ETH
            if (msg.value > totalPay) {
                payable(msg.sender).transfer(msg.value - totalPay);
            }
        } else {
            // ERC20 支付（仍需手動轉帳，因為無法呼叫專用入口）
            require(msg.value == 0, "Cannot send ETH");
            IERC20(sale.payToken).safeTransferFrom(msg.sender, sale.treasury, totalPay);
        }
        
        // 計算需要轉移的碎片代幣數量（轉換為 Wei）
        uint256 amountWei = amount * 10**18;
        
        // 檢查合約是否有足夠的代幣
        uint256 contractBalance = IERC20(sale.fractionToken).balanceOf(address(this));
        require(contractBalance >= amountWei, "Insufficient tokens in contract");
        
        // 從合約轉移碎片代幣給買家
        IERC20(sale.fractionToken).safeTransfer(msg.sender, amountWei);
        
        // 更新銷售狀態
        sale.sold += amount;
        purchased[tokenId][msg.sender] += amount;
        
        emit FractionBought(tokenId, msg.sender, amount, totalPay, purchased[tokenId][msg.sender]);
    }
    
    /**
     * @dev 存入碎片代幣到合約（由擁有者調用）
     */
    function depositTokens(uint256 tokenId, uint256 amountWei) external onlyOwner {
        // 獲取碎片代幣地址
        address fractionTokenAddr = vaultFactory.fractionTokens(tokenId);
        require(fractionTokenAddr != address(0), "Not fractionalized");
        
        IERC20(fractionTokenAddr).safeTransferFrom(msg.sender, address(this), amountWei);
    }
    
    /**
     * @dev 暫停/恢復銷售
     */
    function setSaleActive(uint256 tokenId, bool active) external onlyOwner {
        sales[tokenId].active = active;
        emit SalePaused(tokenId, !active);
    }
    
    /**
     * @dev 獲取銷售信息
     */
    function getSaleInfo(uint256 tokenId) external view returns (Sale memory) {
        return sales[tokenId];
    }
    
    /**
     * @dev 獲取用戶購買數量
     */
    function getUserPurchased(uint256 tokenId, address user) external view returns (uint256) {
        return purchased[tokenId][user];
    }
    
    /**
     * @dev 獲取剩餘可購買數量
     */
    function getRemaining(uint256 tokenId) external view returns (uint256) {
        Sale storage sale = sales[tokenId];
        return sale.cap - sale.sold;
    }
}

