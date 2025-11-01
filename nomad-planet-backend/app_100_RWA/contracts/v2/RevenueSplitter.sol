// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title RevenueSplitter
 * @dev 收益分配器 - 使用全域指數 RPS (Revenue Per Share) 模型
 * 
 * 核心原理：
 * - accRevenuePerShare: 累積收益指數，每份額累積的收益
 * - userDebt: 用戶債務，記錄用戶已計入的收益
 * - 待領收益 = (用戶份額 * accRevenuePerShare) - userDebt
 * 
 * 特點：
 * - 不需要快照，Gas 效率更高
 * - 支援三種收益池（ETH、USDT、SPOD）
 * - 實時計算，無需觸發分配
 */
contract RevenueSplitter is AccessControl, ReentrancyGuard, Pausable {
    using SafeERC20 for IERC20;

    // ========== 角色定義 ==========
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant DEPOSITOR_ROLE = keccak256("DEPOSITOR_ROLE");
    bytes32 public constant VAULT_ROLE = keccak256("VAULT_ROLE");

    // ========== 收益池配置 ==========
    
    // 收益池結構
    struct RevenuePool {
        address rewardToken;           // 收益代幣地址（0x0 表示 ETH）
        uint256 totalShares;           // 總份額數
        uint256 accRevenuePerShare;    // 累積收益指數（乘以 1e18 精度）
        uint256 totalRevenue;          // 累積總收益
        uint256 totalClaimed;          // 已領取總額
        bool isActive;                 // 是否啟用
    }
    
    // 用戶持倉信息
    struct UserInfo {
        uint256 shares;                // 用戶份額
        uint256 revenueDebt;           // 收益債務
        uint256 totalClaimed;          // 累積已領取
    }
    
    // ========== 狀態變數 ==========
    
    // 收益池 ID => 收益池資訊
    mapping(bytes32 => RevenuePool) public revenuePools;
    
    // 收益池 ID => 用戶地址 => 用戶資訊
    mapping(bytes32 => mapping(address => UserInfo)) public userInfo;
    
    // 項目 ID => 收益池 ID 列表
    mapping(uint256 => bytes32[]) public projectPools;
    
    // 精度因子
    uint256 public constant PRECISION = 1e18;
    
    // ========== 事件 ==========
    
    event PoolCreated(
        bytes32 indexed poolId,
        uint256 indexed projectId,
        address indexed rewardToken
    );
    
    event RevenueDeposited(
        bytes32 indexed poolId,
        uint256 amount,
        uint256 accRevenuePerShare
    );
    
    event SharesUpdated(
        bytes32 indexed poolId,
        address indexed user,
        uint256 oldShares,
        uint256 newShares
    );
    
    event Claimed(
        bytes32 indexed poolId,
        address indexed user,
        uint256 amount
    );
    
    event PoolStatusChanged(bytes32 indexed poolId, bool isActive);

    // ========== 建構子 ==========
    
    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
        _grantRole(DEPOSITOR_ROLE, msg.sender);
    }

    // ========== 管理功能 ==========
    
    /**
     * @dev 創建收益池
     * @param projectId 項目 ID
     * @param rewardToken 收益代幣地址（0x0 表示 ETH）
     * @return poolId 收益池 ID
     */
    function createPool(
        uint256 projectId,
        address rewardToken
    ) external onlyRole(ADMIN_ROLE) returns (bytes32) {
        bytes32 poolId = keccak256(abi.encodePacked(projectId, rewardToken));
        
        require(!revenuePools[poolId].isActive, "Pool already exists");
        
        revenuePools[poolId] = RevenuePool({
            rewardToken: rewardToken,
            totalShares: 0,
            accRevenuePerShare: 0,
            totalRevenue: 0,
            totalClaimed: 0,
            isActive: true
        });
        
        projectPools[projectId].push(poolId);
        
        emit PoolCreated(poolId, projectId, rewardToken);
        
        return poolId;
    }
    
    /**
     * @dev 設定收益池狀態
     */
    function setPoolStatus(bytes32 poolId, bool isActive) 
        external 
        onlyRole(ADMIN_ROLE) 
    {
        require(revenuePools[poolId].rewardToken != address(0), "Pool not found");
        revenuePools[poolId].isActive = isActive;
        emit PoolStatusChanged(poolId, isActive);
    }

    // ========== 收益存入功能 ==========
    
    /**
     * @dev 存入收益（ERC20）
     */
    function depositRevenue(
        bytes32 poolId,
        uint256 amount
    ) external onlyRole(DEPOSITOR_ROLE) nonReentrant whenNotPaused {
        RevenuePool storage pool = revenuePools[poolId];
        require(pool.isActive, "Pool not active");
        require(pool.rewardToken != address(0), "Invalid pool");
        require(amount > 0, "Amount must be > 0");
        require(pool.totalShares > 0, "No shares");
        
        // 轉入收益代幣
        IERC20(pool.rewardToken).safeTransferFrom(
            msg.sender,
            address(this),
            amount
        );
        
        // 更新累積收益指數
        pool.accRevenuePerShare += (amount * PRECISION) / pool.totalShares;
        pool.totalRevenue += amount;
        
        emit RevenueDeposited(poolId, amount, pool.accRevenuePerShare);
    }
    
    /**
     * @dev 存入收益（ETH）
     */
    function depositRevenueETH(bytes32 poolId) 
        external 
        payable 
        onlyRole(DEPOSITOR_ROLE) 
        nonReentrant 
        whenNotPaused 
    {
        RevenuePool storage pool = revenuePools[poolId];
        require(pool.isActive, "Pool not active");
        require(pool.rewardToken == address(0), "Not ETH pool");
        require(msg.value > 0, "Amount must be > 0");
        require(pool.totalShares > 0, "No shares");
        
        // 更新累積收益指數
        pool.accRevenuePerShare += (msg.value * PRECISION) / pool.totalShares;
        pool.totalRevenue += msg.value;
        
        emit RevenueDeposited(poolId, msg.value, pool.accRevenuePerShare);
    }

    // ========== 份額管理 ==========
    
    /**
     * @dev 更新用戶份額（由 Vault 調用）
     */
    function updateShares(
        bytes32 poolId,
        address user,
        uint256 newShares
    ) external onlyRole(VAULT_ROLE) {
        _updateShares(poolId, user, newShares);
    }
    
    /**
     * @dev 批量更新用戶份額
     */
    function batchUpdateShares(
        bytes32 poolId,
        address[] calldata users,
        uint256[] calldata shares
    ) external onlyRole(VAULT_ROLE) {
        require(users.length == shares.length, "Length mismatch");
        
        for (uint256 i = 0; i < users.length; i++) {
            _updateShares(poolId, users[i], shares[i]);
        }
    }
    
    /**
     * @dev 內部更新份額邏輯
     */
    function _updateShares(
        bytes32 poolId,
        address user,
        uint256 newShares
    ) internal {
        RevenuePool storage pool = revenuePools[poolId];
        require(pool.isActive, "Pool not active");
        require(user != address(0), "Invalid user");
        
        UserInfo storage info = userInfo[poolId][user];
        uint256 oldShares = info.shares;
        
        // 自動領取舊份額的收益（只有在有待領取收益時才領取）
        if (oldShares > 0 && pool.accRevenuePerShare > 0) {
            uint256 pending = _pendingRevenue(poolId, user);
            if (pending > 0) {
                _claim(poolId, user);
            }
        }
        
        // 更新份額
        pool.totalShares = pool.totalShares - oldShares + newShares;
        info.shares = newShares;
        
        // 更新債務（重要：防止新份額領取之前的收益）
        info.revenueDebt = (newShares * pool.accRevenuePerShare) / PRECISION;
        
        emit SharesUpdated(poolId, user, oldShares, newShares);
    }

    // ========== 領取功能 ==========
    
    /**
     * @dev 用戶領取收益
     */
    function claim(bytes32 poolId) 
        external 
        nonReentrant 
        whenNotPaused 
        returns (uint256) 
    {
        return _claim(poolId, msg.sender);
    }
    
    /**
     * @dev 批量領取多個收益池
     */
    function claimMultiple(bytes32[] calldata poolIds) 
        external 
        nonReentrant 
        whenNotPaused 
        returns (uint256[] memory amounts) 
    {
        amounts = new uint256[](poolIds.length);
        
        for (uint256 i = 0; i < poolIds.length; i++) {
            amounts[i] = _claim(poolIds[i], msg.sender);
        }
        
        return amounts;
    }
    
    /**
     * @dev 內部領取邏輯
     */
    function _claim(bytes32 poolId, address user) 
        internal 
        returns (uint256) 
    {
        RevenuePool storage pool = revenuePools[poolId];
        UserInfo storage info = userInfo[poolId][user];
        
        require(pool.isActive, "Pool not active");
        
        // 計算待領取金額
        uint256 pending = _pendingRevenue(poolId, user);
        
        if (pending > 0) {
            // 更新債務
            info.revenueDebt = (info.shares * pool.accRevenuePerShare) / PRECISION;
            info.totalClaimed += pending;
            pool.totalClaimed += pending;
            
            // 轉移收益
            if (pool.rewardToken == address(0)) {
                // ETH
                (bool success, ) = user.call{value: pending}("");
                require(success, "ETH transfer failed");
            } else {
                // ERC20
                IERC20(pool.rewardToken).safeTransfer(user, pending);
            }
            
            emit Claimed(poolId, user, pending);
        }
        
        return pending;
    }

    // ========== 查詢功能 ==========
    
    /**
     * @dev 查詢待領取收益
     */
    function pendingRevenue(bytes32 poolId, address user) 
        external 
        view 
        returns (uint256) 
    {
        return _pendingRevenue(poolId, user);
    }
    
    /**
     * @dev 內部計算待領取收益
     */
    function _pendingRevenue(bytes32 poolId, address user) 
        internal 
        view 
        returns (uint256) 
    {
        RevenuePool storage pool = revenuePools[poolId];
        UserInfo storage info = userInfo[poolId][user];
        
        if (info.shares == 0) {
            return 0;
        }
        
        // pending = (shares * accRevenuePerShare) - revenueDebt
        uint256 accumulated = (info.shares * pool.accRevenuePerShare) / PRECISION;
        
        if (accumulated <= info.revenueDebt) {
            return 0;
        }
        
        return accumulated - info.revenueDebt;
    }
    
    /**
     * @dev 查詢項目的所有收益池
     */
    function getProjectPools(uint256 projectId) 
        external 
        view 
        returns (bytes32[] memory) 
    {
        return projectPools[projectId];
    }
    
    /**
     * @dev 查詢收益池詳情
     */
    function getPoolInfo(bytes32 poolId) 
        external 
        view 
        returns (
            address rewardToken,
            uint256 totalShares,
            uint256 accRevenuePerShare,
            uint256 totalRevenue,
            uint256 totalClaimed,
            bool isActive
        ) 
    {
        RevenuePool storage pool = revenuePools[poolId];
        return (
            pool.rewardToken,
            pool.totalShares,
            pool.accRevenuePerShare,
            pool.totalRevenue,
            pool.totalClaimed,
            pool.isActive
        );
    }
    
    /**
     * @dev 查詢用戶資訊
     */
    function getUserInfo(bytes32 poolId, address user) 
        external 
        view 
        returns (
            uint256 shares,
            uint256 revenueDebt,
            uint256 totalClaimed,
            uint256 pending
        ) 
    {
        UserInfo storage info = userInfo[poolId][user];
        return (
            info.shares,
            info.revenueDebt,
            info.totalClaimed,
            _pendingRevenue(poolId, user)
        );
    }

    // ========== 管理功能 ==========
    
    /**
     * @dev 暫停
     */
    function pause() external onlyRole(ADMIN_ROLE) {
        _pause();
    }
    
    /**
     * @dev 恢復
     */
    function unpause() external onlyRole(ADMIN_ROLE) {
        _unpause();
    }
    
    /**
     * @dev 緊急提取
     */
    function emergencyWithdraw(
        address token,
        address to,
        uint256 amount
    ) external onlyRole(ADMIN_ROLE) {
        require(to != address(0), "Invalid recipient");
        
        if (token == address(0)) {
            (bool success, ) = to.call{value: amount}("");
            require(success, "ETH transfer failed");
        } else {
            IERC20(token).safeTransfer(to, amount);
        }
    }
    
    /**
     * @dev 接收 ETH
     */
    receive() external payable {}
}

