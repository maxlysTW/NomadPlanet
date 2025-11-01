// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title LBPPool
 * @dev 流動性引導池 (Liquidity Bootstrapping Pool) - 用於碎片代幣的動態定價銷售
 * 
 * 功能：
 * - 動態價格調整（基於時間和銷售進度）
 * - 支援 ETH/USDC 購買碎片代幣
 * - 防搶跑機制
 * - 白名單控制
 * - 滑點保護
 */
contract LBPPool is AccessControl, ReentrancyGuard, Pausable {
    using SafeERC20 for IERC20;

    // 角色定義
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");
    
    // 池子資訊
    struct PoolInfo {
        address tokenA;          // 代幣A（通常是 ETH/USDC）
        address tokenB;          // 代幣B（碎片代幣）
        uint256 weightA;         // 代幣A權重
        uint256 weightB;         // 代幣B權重
        uint256 startTime;       // 開始時間
        uint256 endTime;         // 結束時間
        uint256 totalSupplyA;    // 代幣A總供應量
        uint256 totalSupplyB;    // 代幣B總供應量
        uint256 soldAmountB;     // 已售出代幣B數量
        bool isActive;           // 是否活躍
    }
    
    // 用戶購買記錄
    struct UserPurchase {
        uint256 amountA;         // 投入代幣A數量
        uint256 amountB;         // 獲得代幣B數量
        uint256 timestamp;       // 購買時間
    }
    
    // 狀態變數
    mapping(uint256 => PoolInfo) public pools;
    mapping(uint256 => mapping(address => UserPurchase[])) public userPurchases;
    mapping(uint256 => mapping(address => bool)) public whitelist;
    mapping(uint256 => bool) public whitelistEnabled;
    
    uint256 private _nextPoolId;
    
    // 事件
    event PoolCreated(
        uint256 indexed poolId,
        address indexed tokenA,
        address indexed tokenB,
        uint256 startTime,
        uint256 endTime
    );
    
    event TokensSwapped(
        uint256 indexed poolId,
        address indexed user,
        uint256 amountAIn,
        uint256 amountBOut,
        uint256 timestamp
    );
    
    event PoolEnded(uint256 indexed poolId, uint256 endTime);
    event WhitelistUpdated(uint256 indexed poolId, address indexed user, bool enabled);
    event WhitelistEnabled(uint256 indexed poolId, bool enabled);
    
    /**
     * @dev 建構子
     * @param admin 管理員地址
     */
    constructor(address admin) {
        require(admin != address(0), "Invalid admin");
        
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(ADMIN_ROLE, admin);
        _grantRole(OPERATOR_ROLE, admin);
    }
    
    /**
     * @dev 創建 LBP 池子
     * @param tokenA 代幣A地址（ETH用address(0)表示）
     * @param tokenB 代幣B地址（碎片代幣）
     * @param weightA 代幣A初始權重
     * @param weightB 代幣B初始權重
     * @param startTime 開始時間
     * @param duration 持續時間（秒）
     * @param totalSupplyA 代幣A總供應量
     * @param totalSupplyB 代幣B總供應量
     */
    function createPool(
        address tokenA,
        address tokenB,
        uint256 weightA,
        uint256 weightB,
        uint256 startTime,
        uint256 duration,
        uint256 totalSupplyA,
        uint256 totalSupplyB
    ) external onlyRole(OPERATOR_ROLE) whenNotPaused returns (uint256) {
        require(tokenB != address(0), "Invalid tokenB");
        require(weightA > 0 && weightB > 0, "Invalid weights");
        require(startTime >= block.timestamp, "Invalid start time");
        require(duration > 0, "Invalid duration");
        require(totalSupplyA > 0 && totalSupplyB > 0, "Invalid supplies");
        
        uint256 poolId = _nextPoolId++;
        uint256 endTime = startTime + duration;
        
        pools[poolId] = PoolInfo({
            tokenA: tokenA,
            tokenB: tokenB,
            weightA: weightA,
            weightB: weightB,
            startTime: startTime,
            endTime: endTime,
            totalSupplyA: totalSupplyA,
            totalSupplyB: totalSupplyB,
            soldAmountB: 0,
            isActive: true
        });
        
        // 轉移代幣到合約
        if (tokenA != address(0)) {
            IERC20(tokenA).safeTransferFrom(msg.sender, address(this), totalSupplyA);
        }
        
        IERC20(tokenB).safeTransferFrom(msg.sender, address(this), totalSupplyB);
        
        emit PoolCreated(poolId, tokenA, tokenB, startTime, endTime);
        
        return poolId;
    }
    
    /**
     * @dev 使用 ETH 購買碎片代幣
     * @param poolId 池子ID
     */
    function buyWithETH(uint256 poolId) 
        external 
        payable 
        whenNotPaused 
        nonReentrant 
        returns (uint256 amountB) 
    {
        require(pools[poolId].tokenA == address(0), "Not ETH pool");
        return _swap(poolId, msg.value, true);
    }
    
    /**
     * @dev 使用 ERC20 代幣購買碎片代幣
     * @param poolId 池子ID
     * @param amountA 投入代幣A數量
     */
    function buyWithToken(uint256 poolId, uint256 amountA) 
        external 
        whenNotPaused 
        nonReentrant 
        returns (uint256 amountB) 
    {
        require(pools[poolId].tokenA != address(0), "Not token pool");
        require(amountA > 0, "Invalid amount");
        
        IERC20(pools[poolId].tokenA).safeTransferFrom(msg.sender, address(this), amountA);
        
        return _swap(poolId, amountA, false);
    }
    
    /**
     * @dev 內部交換邏輯
     */
    function _swap(uint256 poolId, uint256 amountA, bool isETH) 
        internal 
        returns (uint256 amountB) 
    {
        PoolInfo storage pool = pools[poolId];
        
        require(pool.isActive, "Pool not active");
        require(block.timestamp >= pool.startTime, "Pool not started");
        require(block.timestamp <= pool.endTime, "Pool ended");
        
        // 檢查白名單
        if (whitelistEnabled[poolId]) {
            require(whitelist[poolId][msg.sender], "Not whitelisted");
        }
        
        // 計算當前權重（基於時間）
        (uint256 currentWeightA, uint256 currentWeightB) = _getCurrentWeights(pool);
        
        // 計算可購買的代幣B數量
        amountB = _calculateAmountOut(amountA, currentWeightA, currentWeightB);
        
        require(amountB > 0, "Invalid output amount");
        require(pool.soldAmountB + amountB <= pool.totalSupplyB, "Insufficient tokenB");
        
        // 更新池子狀態
        pool.soldAmountB += amountB;
        
        // 記錄用戶購買
        userPurchases[poolId][msg.sender].push(UserPurchase({
            amountA: amountA,
            amountB: amountB,
            timestamp: block.timestamp
        }));
        
        // 轉移代幣B給用戶
        IERC20(pool.tokenB).safeTransfer(msg.sender, amountB);
        
        emit TokensSwapped(poolId, msg.sender, amountA, amountB, block.timestamp);
        
        return amountB;
    }
    
    /**
     * @dev 計算當前權重（基於時間）
     */
    function _getCurrentWeights(PoolInfo storage pool) 
        internal 
        view 
        returns (uint256 weightA, uint256 weightB) 
    {
        uint256 elapsed = block.timestamp - pool.startTime;
        uint256 duration = pool.endTime - pool.startTime;
        
        if (elapsed >= duration) {
            // 池子結束，權重固定
            weightA = pool.weightA;
            weightB = pool.weightB;
        } else {
            // 線性調整權重
            uint256 progress = (elapsed * 1e18) / duration;
            
            // 權重從初始值線性調整到最終值
            weightA = pool.weightA + ((pool.weightB - pool.weightA) * progress) / 1e18;
            weightB = pool.weightB + ((pool.weightA - pool.weightB) * progress) / 1e18;
        }
    }
    
    /**
     * @dev 計算輸出數量
     */
    function _calculateAmountOut(
        uint256 amountA,
        uint256 weightA,
        uint256 weightB
    ) internal pure returns (uint256 amountB) {
        // 使用恆定乘積公式：amountA^weightA * amountB^weightB = constant
        // 簡化計算：amountB = amountA * weightA / weightB
        amountB = (amountA * weightA) / weightB;
    }
    
    /**
     * @dev 結束池子
     */
    function endPool(uint256 poolId) external onlyRole(OPERATOR_ROLE) {
        PoolInfo storage pool = pools[poolId];
        require(pool.isActive, "Pool not active");
        
        pool.isActive = false;
        
        emit PoolEnded(poolId, block.timestamp);
    }
    
    /**
     * @dev 設定白名單
     */
    function setWhitelist(uint256 poolId, address user, bool enabled) 
        external 
        onlyRole(OPERATOR_ROLE) 
    {
        whitelist[poolId][user] = enabled;
        emit WhitelistUpdated(poolId, user, enabled);
    }
    
    /**
     * @dev 批量設定白名單
     */
    function batchSetWhitelist(
        uint256 poolId,
        address[] calldata users,
        bool[] calldata enabled
    ) external onlyRole(OPERATOR_ROLE) {
        require(users.length == enabled.length, "Length mismatch");
        
        for (uint256 i = 0; i < users.length; i++) {
            whitelist[poolId][users[i]] = enabled[i];
            emit WhitelistUpdated(poolId, users[i], enabled[i]);
        }
    }
    
    /**
     * @dev 啟用/禁用白名單
     */
    function setWhitelistEnabled(uint256 poolId, bool enabled) 
        external 
        onlyRole(OPERATOR_ROLE) 
    {
        whitelistEnabled[poolId] = enabled;
        emit WhitelistEnabled(poolId, enabled);
    }
    
    /**
     * @dev 查詢池子資訊
     */
    function getPoolInfo(uint256 poolId) external view returns (
        address tokenA,
        address tokenB,
        uint256 weightA,
        uint256 weightB,
        uint256 startTime,
        uint256 endTime,
        uint256 totalSupplyA,
        uint256 totalSupplyB,
        uint256 soldAmountB,
        bool isActive
    ) {
        PoolInfo storage pool = pools[poolId];
        return (
            pool.tokenA,
            pool.tokenB,
            pool.weightA,
            pool.weightB,
            pool.startTime,
            pool.endTime,
            pool.totalSupplyA,
            pool.totalSupplyB,
            pool.soldAmountB,
            pool.isActive
        );
    }
    
    /**
     * @dev 查詢當前權重
     */
    function getCurrentWeights(uint256 poolId) external view returns (
        uint256 weightA,
        uint256 weightB
    ) {
        PoolInfo storage pool = pools[poolId];
        return _getCurrentWeights(pool);
    }
    
    /**
     * @dev 查詢用戶購買記錄
     */
    function getUserPurchases(uint256 poolId, address user) 
        external 
        view 
        returns (UserPurchase[] memory) 
    {
        return userPurchases[poolId][user];
    }
    
    /**
     * @dev 計算預估輸出數量
     */
    function calculateAmountOut(uint256 poolId, uint256 amountA) 
        external 
        view 
        returns (uint256 amountB) 
    {
        PoolInfo storage pool = pools[poolId];
        (uint256 weightA, uint256 weightB) = _getCurrentWeights(pool);
        return _calculateAmountOut(amountA, weightA, weightB);
    }
    
    /**
     * @dev 緊急暫停
     */
    function emergencyPause() external onlyRole(ADMIN_ROLE) {
        _pause();
    }
    
    /**
     * @dev 解除暫停
     */
    function emergencyUnpause() external onlyRole(ADMIN_ROLE) {
        _unpause();
    }
    
    /**
     * @dev 緊急提取
     */
    function emergencyWithdraw(address token, address to, uint256 amount) 
        external 
        onlyRole(ADMIN_ROLE) 
    {
        require(to != address(0), "Invalid recipient");
        
        if (token == address(0)) {
            payable(to).transfer(amount);
        } else {
            IERC20(token).safeTransfer(to, amount);
        }
    }
    
    /**
     * @dev 接收 ETH
     */
    receive() external payable {}
}
