// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

/**
 * @title Treasury
 * @dev 平台資金管理合約，管理 ETH 和 ERC20 代幣
 * 
 * 功能：
 * - 接收募資收入
 * - 管理營運資金
 * - 支援多簽操作
 * - 緊急暫停功能
 * - 固定比例收益分配（70% Fraction Pool / 20% SPOD Pool / 10% Treasury）
 */
contract Treasury is AccessControl, Pausable, ReentrancyGuard {
    using SafeERC20 for IERC20;
    
    // 角色定義
    bytes32 public constant TREASURER_ROLE = keccak256("TREASURER_ROLE");
    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");
    
    // 收益分配比例（基數1000）
    uint256 public constant FRACTION_POOL_RATIO = 700;  // 70%
    uint256 public constant SPOD_POOL_RATIO = 200;      // 20%
    uint256 public constant TREASURY_RATIO = 100;       // 10%
    uint256 public constant TOTAL_RATIO = 1000;         // 100%
    
    // 收益池地址
    address public revenuePoolFraction;
    address public revenuePoolSpod;
    
    // 資金統計
    uint256 public totalETHReceived;
    uint256 public totalETHSpent;
    mapping(address => uint256) public totalTokenReceived;
    mapping(address => uint256) public totalTokenSpent;
    
    // 資金來源分類追蹤
    uint256 public spodFundraisingTotal;      // SPOD 募資總額
    uint256 public scmhSalesTotal;            // SCMH 碎片銷售總額
    uint256 public landSalesTotal;             // LAND 碎片銷售總額
    uint256 public rentalRevenueTotal;         // 租金收益總額（未來使用）
    
    // 事件
    event ETHReceived(address indexed from, uint256 amount, string reason);
    event ETHSent(address indexed to, uint256 amount, string reason);
    event TokenReceived(address indexed token, address indexed from, uint256 amount, string reason);
    event TokenSent(address indexed token, address indexed to, uint256 amount, string reason);
    event EmergencyWithdraw(address indexed token, address indexed to, uint256 amount);
    event RevenueDistributed(address indexed token, uint256 totalAmount, uint256 fractionAmount, uint256 spodAmount, uint256 treasuryAmount);
    event RevenuePoolUpdated(address indexed oldFractionPool, address newFractionPool, address oldSpodPool, address newSpodPool);
    event AssetSaleReceived(uint8 indexed assetType, address indexed from, uint256 amount, string reason);
    event SPODFundraisingReceived(address indexed from, uint256 amount, string reason);
    event RentalRevenueReceived(address indexed from, uint256 amount, string reason);
    event ManualDistribution(address indexed to, uint256 amount, string reason);
    
    /**
     * @dev 建構子
     * @param admin 管理員地址
     * @param treasurer 財務管理員地址
     */
    constructor(address admin, address treasurer) {
        require(admin != address(0), "Invalid admin");
        require(treasurer != address(0), "Invalid treasurer");
        
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(TREASURER_ROLE, treasurer);
        _grantRole(OPERATOR_ROLE, admin); // 管理員同時具備操作員權限
    }
    
    /**
     * @dev 設定收益池地址（僅限 ADMIN_ROLE）
     * @param fractionPool Fraction Pool 地址
     * @param spodPool SPOD Pool 地址
     */
    function setRevenuePools(address fractionPool, address spodPool) 
        external 
        onlyRole(DEFAULT_ADMIN_ROLE) 
    {
        require(fractionPool != address(0), "Invalid fraction pool");
        require(spodPool != address(0), "Invalid SPOD pool");
        
        address oldFractionPool = revenuePoolFraction;
        address oldSpodPool = revenuePoolSpod;
        
        revenuePoolFraction = fractionPool;
        revenuePoolSpod = spodPool;
        
        emit RevenuePoolUpdated(oldFractionPool, fractionPool, oldSpodPool, spodPool);
    }
    
    /**
     * @dev 接收 ETH（僅限授權地址）
     */
    function depositETH(string calldata reason) external payable onlyRole(OPERATOR_ROLE) whenNotPaused nonReentrant {
        require(msg.value > 0, "No ETH sent");
        
        totalETHReceived += msg.value;
        emit ETHReceived(msg.sender, msg.value, reason);
    }
    
    /**
     * @dev 接收資產銷售收入（SCMH/LAND 碎片銷售）
     * @param assetType 資產類型：0=SCMH, 1=LAND
     * @param reason 銷售原因描述
     */
    function receiveAssetSaleRevenue(uint8 assetType, string calldata reason) 
        external 
        payable 
        onlyRole(OPERATOR_ROLE) 
        whenNotPaused 
        nonReentrant 
    {
        require(msg.value > 0, "No ETH sent");
        require(assetType <= 1, "Invalid asset type");
        
        // 100% 保留在財政庫，不自動分配
        totalETHReceived += msg.value;
        
        // 記錄資金來源
        if (assetType == 0) {
            scmhSalesTotal += msg.value;
        } else {
            landSalesTotal += msg.value;
        }
        
        emit AssetSaleReceived(assetType, msg.sender, msg.value, reason);
    }
    
    /**
     * @dev 接收 SPOD 募資收入
     * @param reason 募資原因描述
     */
    function receiveSPODFundraising(string calldata reason) 
        external 
        payable 
        onlyRole(OPERATOR_ROLE) 
        whenNotPaused 
        nonReentrant 
    {
        require(msg.value > 0, "No ETH sent");
        
        totalETHReceived += msg.value;
        spodFundraisingTotal += msg.value;
        
        emit SPODFundraisingReceived(msg.sender, msg.value, reason);
    }
    
    /**
     * @dev 接收租金收益（未來使用，自動分配到收益池）
     * @param reason 收益原因描述
     */
    function receiveRentalRevenue(string calldata reason) 
        external 
        payable 
        onlyRole(OPERATOR_ROLE) 
        whenNotPaused 
        nonReentrant 
    {
        require(msg.value > 0, "No ETH sent");
        require(revenuePoolFraction != address(0), "Fraction pool not set");
        require(revenuePoolSpod != address(0), "SPOD pool not set");
        
        totalETHReceived += msg.value;
        rentalRevenueTotal += msg.value;
        
        // 自動按比例分配：70% Fraction / 20% SPOD / 10% Treasury
        uint256 fractionAmount = (msg.value * FRACTION_POOL_RATIO) / TOTAL_RATIO;
        uint256 spodAmount = (msg.value * SPOD_POOL_RATIO) / TOTAL_RATIO;
        uint256 treasuryAmount = msg.value - fractionAmount - spodAmount;
        
        // 轉帳到收益池
        if (fractionAmount > 0) {
            (bool success1, ) = payable(revenuePoolFraction).call{value: fractionAmount}("");
            require(success1, "Fraction pool transfer failed");
        }
        
        if (spodAmount > 0) {
            (bool success2, ) = payable(revenuePoolSpod).call{value: spodAmount}("");
            require(success2, "SPOD pool transfer failed");
        }
        
        emit RentalRevenueReceived(msg.sender, msg.value, reason);
        emit RevenueDistributed(address(0), msg.value, fractionAmount, spodAmount, treasuryAmount);
    }
    
    /**
     * @dev 發送 ETH（僅限 TREASURER_ROLE）
     * @param to 接收地址
     * @param amount 發送數量
     * @param reason 發送原因
     */
    function sendETH(
        address to,
        uint256 amount,
        string calldata reason
    ) external onlyRole(TREASURER_ROLE) whenNotPaused nonReentrant {
        require(to != address(0), "Invalid recipient");
        require(amount > 0, "Invalid amount");
        require(address(this).balance >= amount, "Insufficient balance");
        
        totalETHSpent += amount;
        
        (bool success, ) = to.call{value: amount}("");
        require(success, "ETH transfer failed");
        
        emit ETHSent(to, amount, reason);
    }
    
    /**
     * @dev 接收 ERC20 代幣（僅限授權地址）
     * @param token 代幣合約地址
     * @param amount 接收數量
     * @param reason 接收原因
     */
    function depositToken(
        address token,
        uint256 amount,
        string calldata reason
    ) external onlyRole(OPERATOR_ROLE) whenNotPaused nonReentrant {
        require(token != address(0), "Invalid token");
        require(amount > 0, "Invalid amount");
        
        IERC20(token).safeTransferFrom(msg.sender, address(this), amount);
        
        totalTokenReceived[token] += amount;
        emit TokenReceived(token, msg.sender, amount, reason);
    }
    
    /**
     * @dev 發送 ERC20 代幣（僅限 TREASURER_ROLE）
     * @param token 代幣合約地址
     * @param to 接收地址
     * @param amount 發送數量
     * @param reason 發送原因
     */
    function sendToken(
        address token,
        address to,
        uint256 amount,
        string calldata reason
    ) external onlyRole(TREASURER_ROLE) whenNotPaused nonReentrant {
        require(token != address(0), "Invalid token");
        require(to != address(0), "Invalid recipient");
        require(amount > 0, "Invalid amount");
        
        totalTokenSpent[token] += amount;
        
        IERC20(token).safeTransfer(to, amount);
        emit TokenSent(token, to, amount, reason);
    }
    
    /**
     * @dev 批量發送 ETH
     * @param recipients 接收地址陣列
     * @param amounts 發送數量陣列
     * @param reason 發送原因
     */
    function batchSendETH(
        address[] calldata recipients,
        uint256[] calldata amounts,
        string calldata reason
    ) external onlyRole(TREASURER_ROLE) whenNotPaused nonReentrant {
        require(recipients.length == amounts.length, "Arrays length mismatch");
        require(recipients.length > 0, "Empty arrays");
        
        uint256 totalAmount = 0;
        for (uint256 i = 0; i < amounts.length; i++) {
            totalAmount += amounts[i];
        }
        
        require(address(this).balance >= totalAmount, "Insufficient balance");
        
        for (uint256 i = 0; i < recipients.length; i++) {
            require(recipients[i] != address(0), "Invalid recipient");
            require(amounts[i] > 0, "Invalid amount");
            
            (bool success, ) = recipients[i].call{value: amounts[i]}("");
            require(success, "ETH transfer failed");
            
            emit ETHSent(recipients[i], amounts[i], reason);
        }
        
        totalETHSpent += totalAmount;
    }
    
    /**
     * @dev 緊急提取（僅限 DEFAULT_ADMIN_ROLE）
     * @param token 代幣地址（address(0) 表示 ETH）
     * @param to 接收地址
     * @param amount 提取數量（0 表示全部）
     */
    function emergencyWithdraw(
        address token,
        address to,
        uint256 amount
    ) external onlyRole(DEFAULT_ADMIN_ROLE) {
        require(to != address(0), "Invalid recipient");
        
        if (token == address(0)) {
            // 提取 ETH
            uint256 ethAmount = amount == 0 ? address(this).balance : amount;
            require(ethAmount > 0, "No ETH to withdraw");
            
            (bool success, ) = to.call{value: ethAmount}("");
            require(success, "ETH transfer failed");
            
            emit EmergencyWithdraw(address(0), to, ethAmount);
        } else {
            // 提取 ERC20 代幣
            IERC20 tokenContract = IERC20(token);
            uint256 tokenAmount = amount == 0 ? tokenContract.balanceOf(address(this)) : amount;
            require(tokenAmount > 0, "No tokens to withdraw");
            
            tokenContract.safeTransfer(to, tokenAmount);
            emit EmergencyWithdraw(token, to, tokenAmount);
        }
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
     * @dev 獲取資金統計
     * @return ethBalance ETH 餘額
     * @return ethReceived 累計接收 ETH
     * @return ethSpent 累計支出 ETH
     */
    function getETHStats() external view returns (
        uint256 ethBalance,
        uint256 ethReceived,
        uint256 ethSpent
    ) {
        return (
            address(this).balance,
            totalETHReceived,
            totalETHSpent
        );
    }
    
    /**
     * @dev 獲取代幣統計
     * @param token 代幣地址
     * @return balance 代幣餘額
     * @return received 累計接收
     * @return spent 累計支出
     */
    function getTokenStats(address token) external view returns (
        uint256 balance,
        uint256 received,
        uint256 spent
    ) {
        require(token != address(0), "Invalid token");
        
        return (
            IERC20(token).balanceOf(address(this)),
            totalTokenReceived[token],
            totalTokenSpent[token]
        );
    }
    
    /**
     * @dev 分配收益（僅限 TREASURER_ROLE）
     * @param token 收益代幣地址（address(0) 表示 ETH）
     * @param amount 分配總額
     */
    function distributeRevenue(address token, uint256 amount) 
        external 
        onlyRole(TREASURER_ROLE) 
        whenNotPaused 
        nonReentrant 
    {
        require(amount > 0, "Amount must be > 0");
        require(revenuePoolFraction != address(0), "Fraction pool not set");
        require(revenuePoolSpod != address(0), "SPOD pool not set");
        
        // 計算分配金額
        uint256 fractionAmount = (amount * FRACTION_POOL_RATIO) / TOTAL_RATIO;
        uint256 spodAmount = (amount * SPOD_POOL_RATIO) / TOTAL_RATIO;
        uint256 treasuryAmount = amount - fractionAmount - spodAmount; // 剩餘的歸國庫
        
        if (token == address(0)) {
            // 分配 ETH
            require(address(this).balance >= amount, "Insufficient ETH balance");
            
            if (fractionAmount > 0) {
                (bool success1, ) = payable(revenuePoolFraction).call{value: fractionAmount}("");
                require(success1, "ETH transfer to fraction pool failed");
            }
            
            if (spodAmount > 0) {
                (bool success2, ) = payable(revenuePoolSpod).call{value: spodAmount}("");
                require(success2, "ETH transfer to SPOD pool failed");
            }
        } else {
            // 分配 ERC20 代幣
            require(IERC20(token).balanceOf(address(this)) >= amount, "Insufficient token balance");
            
            if (fractionAmount > 0) {
                IERC20(token).safeTransfer(revenuePoolFraction, fractionAmount);
            }
            
            if (spodAmount > 0) {
                IERC20(token).safeTransfer(revenuePoolSpod, spodAmount);
            }
        }
        
        emit RevenueDistributed(token, amount, fractionAmount, spodAmount, treasuryAmount);
    }
    
    /**
     * @dev 自動分配所有 ETH 餘額
     */
    function distributeAllETH() external onlyRole(TREASURER_ROLE) whenNotPaused nonReentrant {
        uint256 balance = address(this).balance;
        if (balance > 0) {
            this.distributeRevenue(address(0), balance);
        }
    }
    
    /**
     * @dev 自動分配指定代幣的所有餘額
     * @param token 代幣地址
     */
    function distributeAllTokens(address token) 
        external 
        onlyRole(TREASURER_ROLE) 
        whenNotPaused 
        nonReentrant 
    {
        require(token != address(0), "Invalid token");
        
        uint256 balance = IERC20(token).balanceOf(address(this));
        if (balance > 0) {
            this.distributeRevenue(token, balance);
        }
    }
    
    /**
     * @dev 獲取收益分配比例
     */
    function getRevenueRatios() external pure returns (
        uint256 fractionRatio,
        uint256 spodRatio,
        uint256 treasuryRatio,
        uint256 totalRatio
    ) {
        return (
            FRACTION_POOL_RATIO,
            SPOD_POOL_RATIO,
            TREASURY_RATIO,
            TOTAL_RATIO
        );
    }
    
    /**
     * @dev 計算分配金額
     * @param totalAmount 總金額
     */
    function calculateDistribution(uint256 totalAmount) external pure returns (
        uint256 fractionAmount,
        uint256 spodAmount,
        uint256 treasuryAmount
    ) {
        fractionAmount = (totalAmount * FRACTION_POOL_RATIO) / TOTAL_RATIO;
        spodAmount = (totalAmount * SPOD_POOL_RATIO) / TOTAL_RATIO;
        treasuryAmount = totalAmount - fractionAmount - spodAmount;
    }
    
    /**
     * @dev 手動分配資金到收益池或其他地址
     * @param to 接收地址
     * @param amount 分配數量
     * @param reason 分配原因
     */
    function distributeManually(
        address to,
        uint256 amount,
        string calldata reason
    ) external onlyRole(TREASURER_ROLE) whenNotPaused nonReentrant {
        require(to != address(0), "Invalid recipient");
        require(amount > 0, "Invalid amount");
        require(address(this).balance >= amount, "Insufficient balance");
        
        totalETHSpent += amount;
        
        (bool success, ) = to.call{value: amount}("");
        require(success, "ETH transfer failed");
        
        emit ManualDistribution(to, amount, reason);
    }
    
    /**
     * @dev 查詢財政庫可用餘額
     */
    function getAvailableBalance() external view returns (uint256) {
        return address(this).balance;
    }
    
    /**
     * @dev 查詢所有資金來源統計
     */
    function getFundingStats() external view returns (
        uint256 spodFundraising,
        uint256 scmhSales,
        uint256 landSales,
        uint256 rentalRevenue,
        uint256 totalReceived,
        uint256 totalSpent,
        uint256 available
    ) {
        return (
            spodFundraisingTotal,
            scmhSalesTotal,
            landSalesTotal,
            rentalRevenueTotal,
            totalETHReceived,
            totalETHSpent,
            address(this).balance
        );
    }
    
    /**
     * @dev 接收 ETH（fallback 函數）
     */
    receive() external payable {
        totalETHReceived += msg.value;
        emit ETHReceived(msg.sender, msg.value, "Direct ETH transfer");
    }
}
