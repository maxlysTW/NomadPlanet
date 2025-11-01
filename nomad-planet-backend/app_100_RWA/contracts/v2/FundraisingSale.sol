// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/Strings.sol";
import "./SPOD.sol";
import "./Treasury.sol";

/**
 * @title FundraisingSale
 * @dev 募資合約，接受 ETH 購買 SPOD 代幣
 * 
 * 功能：
 * - ETH 購買 SPOD
 * - 動態價格調整
 * - 募資上限控制
 * - 資金流向 Treasury
 */
contract FundraisingSale is AccessControl, Pausable, ReentrancyGuard {
    using SafeERC20 for IERC20;
    
    // 角色定義
    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");
    
    // 合約引用
    SPOD public immutable spodToken;
    address public immutable treasury;
    
    // 募資參數
    uint256 public spodPriceWei; // 1 SPOD = ? Wei (ETH)
    uint256 public maxSPODForSale; // 最大銷售 SPOD 數量
    uint256 public soldSPOD; // 已銷售 SPOD 數量
    uint256 public minPurchaseWei; // 最小購買金額（Wei）
    uint256 public maxPurchaseWei; // 最大購買金額（Wei）
    
    // 募資狀態
    bool public saleActive;
    uint256 public saleStartTime;
    uint256 public saleEndTime;
    
    // 統計數據
    uint256 public totalETHCollected;
    uint256 public totalSPODSold;
    mapping(address => uint256) public userPurchasedSPOD;
    mapping(address => uint256) public userSpentETH;
    
    // 事件
    event SaleStarted(uint256 startTime, uint256 endTime, uint256 price, uint256 maxSupply);
    event SaleEnded(uint256 endTime);
    event SPODPurchased(address indexed buyer, uint256 ethAmount, uint256 spodAmount);
    event PriceUpdated(uint256 oldPrice, uint256 newPrice);
    event LimitsUpdated(uint256 minPurchase, uint256 maxPurchase);
    event TreasuryUpdated(address indexed oldTreasury, address indexed newTreasury);
    
    /**
     * @dev 建構子
     * @param spodToken_ SPOD 代幣合約地址
     * @param treasury_ 國庫合約地址
     * @param admin 管理員地址
     */
    constructor(
        address spodToken_,
        address treasury_,
        address admin
    ) {
        require(spodToken_ != address(0), "Invalid SPOD token");
        require(treasury_ != address(0), "Invalid treasury");
        require(admin != address(0), "Invalid admin");
        
        spodToken = SPOD(spodToken_);
        treasury = treasury_;
        
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(OPERATOR_ROLE, admin);
        
        // 預設參數
        spodPriceWei = 0.001 ether; // 1 SPOD = 0.001 ETH
        minPurchaseWei = 0.01 ether; // 最小購買 0.01 ETH
        maxPurchaseWei = 10 ether; // 最大購買 10 ETH
    }
    
    /**
     * @dev 購買 SPOD（使用 ETH）
     */
    function buySPOD() external payable whenNotPaused nonReentrant {
        require(saleActive, "Sale not active");
        require(block.timestamp >= saleStartTime, "Sale not started");
        require(block.timestamp <= saleEndTime, "Sale ended");
        require(msg.value >= minPurchaseWei, "Below minimum purchase");
        require(msg.value <= maxPurchaseWei, "Exceeds maximum purchase");
        
        // 計算可購買的 SPOD 數量
        uint256 spodAmount = (msg.value * 1e18) / spodPriceWei;
        require(spodAmount > 0, "Invalid SPOD amount");
        require(soldSPOD + spodAmount <= maxSPODForSale, "Exceeds sale limit");
        
        // 檢查 SPOD 代幣餘額
        require(spodToken.balanceOf(address(this)) >= spodAmount, "Insufficient SPOD balance");
        
        // 更新統計
        soldSPOD += spodAmount;
        totalETHCollected += msg.value;
        totalSPODSold += spodAmount;
        userPurchasedSPOD[msg.sender] += spodAmount;
        userSpentETH[msg.sender] += msg.value;
        
        // 呼叫 Treasury 的 SPOD 募資專用入口
        (bool success, ) = address(treasury).call{value: msg.value}(
            abi.encodeWithSignature(
                "receiveSPODFundraising(string)",
                string(abi.encodePacked("SPOD purchase: ", Strings.toString(spodAmount), " tokens"))
            )
        );
        require(success, "Treasury payment failed");
        
        // 發送 SPOD 給購買者
        IERC20(address(spodToken)).safeTransfer(msg.sender, spodAmount);
        
        emit SPODPurchased(msg.sender, msg.value, spodAmount);
        
        // 檢查是否售完
        if (soldSPOD >= maxSPODForSale) {
            saleActive = false;
            emit SaleEnded(block.timestamp);
        }
    }
    
    /**
     * @dev 開始募資（僅限 OPERATOR_ROLE）
     * @param duration 募資持續時間（秒）
     * @param maxSupply 最大銷售數量
     */
    function startSale(
        uint256 duration,
        uint256 maxSupply
    ) external onlyRole(OPERATOR_ROLE) whenNotPaused {
        require(!saleActive, "Sale already active");
        require(duration > 0, "Invalid duration");
        require(maxSupply > 0, "Invalid max supply");
        require(spodToken.balanceOf(address(this)) >= maxSupply, "Insufficient SPOD balance");
        
        saleStartTime = block.timestamp;
        saleEndTime = block.timestamp + duration;
        maxSPODForSale = maxSupply;
        saleActive = true;
        
        emit SaleStarted(saleStartTime, saleEndTime, spodPriceWei, maxSupply);
    }
    
    /**
     * @dev 結束募資（僅限 OPERATOR_ROLE）
     */
    function endSale() external onlyRole(OPERATOR_ROLE) {
        require(saleActive, "Sale not active");
        
        saleActive = false;
        emit SaleEnded(block.timestamp);
    }
    
    /**
     * @dev 更新 SPOD 價格（僅限 OPERATOR_ROLE）
     * @param newPrice 新價格（Wei）
     */
    function updatePrice(uint256 newPrice) external onlyRole(OPERATOR_ROLE) whenNotPaused {
        require(newPrice > 0, "Invalid price");
        
        uint256 oldPrice = spodPriceWei;
        spodPriceWei = newPrice;
        
        emit PriceUpdated(oldPrice, newPrice);
    }
    
    /**
     * @dev 更新購買限制（僅限 OPERATOR_ROLE）
     * @param minPurchase 最小購買金額
     * @param maxPurchase 最大購買金額
     */
    function updateLimits(
        uint256 minPurchase,
        uint256 maxPurchase
    ) external onlyRole(OPERATOR_ROLE) whenNotPaused {
        require(minPurchase > 0, "Invalid min purchase");
        require(maxPurchase > minPurchase, "Invalid max purchase");
        
        minPurchaseWei = minPurchase;
        maxPurchaseWei = maxPurchase;
        
        emit LimitsUpdated(minPurchase, maxPurchase);
    }
    
    /**
     * @dev 存入 SPOD 代幣到合約（僅限 OPERATOR_ROLE）
     * @param amount 存入數量
     */
    function depositSPOD(uint256 amount) external onlyRole(OPERATOR_ROLE) whenNotPaused {
        require(amount > 0, "Invalid amount");
        
        IERC20(address(spodToken)).safeTransferFrom(msg.sender, address(this), amount);
    }
    
    /**
     * @dev 提取未售完的 SPOD 代幣（僅限 OPERATOR_ROLE）
     * @param to 接收地址
     * @param amount 提取數量（0 表示全部）
     */
    function withdrawSPOD(address to, uint256 amount) external onlyRole(OPERATOR_ROLE) {
        require(to != address(0), "Invalid recipient");
        
        uint256 balance = spodToken.balanceOf(address(this));
        uint256 withdrawAmount = amount == 0 ? balance : amount;
        
        require(withdrawAmount > 0, "No SPOD to withdraw");
        require(withdrawAmount <= balance, "Insufficient balance");
        
        IERC20(address(spodToken)).safeTransfer(to, withdrawAmount);
    }
    
    /**
     * @dev 緊急暫停（僅限 DEFAULT_ADMIN_ROLE）
     */
    function emergencyPause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _pause();
    }
    
    /**
     * @dev 解除暫停（僅限 DEFAULT_ADMIN_ROLE）
     */
    function emergencyUnpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
    }
    
    /**
     * @dev 獲取募資資訊
     * @return active 是否活躍
     * @return startTime 開始時間
     * @return endTime 結束時間
     * @return price 當前價格
     * @return maxSupply 最大供應量
     * @return sold 已銷售數量
     * @return remaining 剩餘數量
     */
    function getSaleInfo() external view returns (
        bool active,
        uint256 startTime,
        uint256 endTime,
        uint256 price,
        uint256 maxSupply,
        uint256 sold,
        uint256 remaining
    ) {
        return (
            saleActive,
            saleStartTime,
            saleEndTime,
            spodPriceWei,
            maxSPODForSale,
            soldSPOD,
            maxSPODForSale - soldSPOD
        );
    }
    
    /**
     * @dev 獲取用戶購買資訊
     * @param user 用戶地址
     * @return purchasedSPOD 已購買 SPOD 數量
     * @return spentETH 已花費 ETH 數量
     */
    function getUserInfo(address user) external view returns (
        uint256 purchasedSPOD,
        uint256 spentETH
    ) {
        return (
            userPurchasedSPOD[user],
            userSpentETH[user]
        );
    }
    
    /**
     * @dev 計算可購買的 SPOD 數量
     * @param ethAmount ETH 數量
     * @return spodAmount 可購買的 SPOD 數量
     */
    function calculateSPODAmount(uint256 ethAmount) external view returns (uint256 spodAmount) {
        return (ethAmount * 1e18) / spodPriceWei;
    }
    
    /**
     * @dev 計算購買 SPOD 所需的 ETH 數量
     * @param spodAmount SPOD 數量
     * @return ethAmount 所需的 ETH 數量
     */
    function calculateETHAmount(uint256 spodAmount) external view returns (uint256 ethAmount) {
        return (spodAmount * spodPriceWei) / 1e18;
    }
    
    /**
     * @dev 獲取募資統計
     * @return totalETH 總收集 ETH
     * @return totalSPOD 總銷售 SPOD
     * @return spodBalance 合約 SPOD 餘額
     */
    function getStats() external view returns (
        uint256 totalETH,
        uint256 totalSPOD,
        uint256 spodBalance
    ) {
        return (
            totalETHCollected,
            totalSPODSold,
            IERC20(address(spodToken)).balanceOf(address(this))
        );
    }
}
