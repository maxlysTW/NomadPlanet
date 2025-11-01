// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "../base/IBasicKYCGate.sol";

/**
 * @title StakingVault
 * @dev 質押金庫 - 支援鎖定期和收益累積
 * 
 * 核心原理：
 * - accRewardPerShare: 累積獎勵指數，每個代幣累積的收益
 * - rewardDebt: 用戶已計算的收益債務
 * - 待領收益 = (用戶質押量 * accRewardPerShare / 1e18) - rewardDebt
 * 
 * 運作方式：
 * - 用戶質押代幣時鎖定 N 個月
 * - 管理員注入收益時更新 accRewardPerShare
 * - 用戶 claim 時鑄造獎勵代幣
 * - 解鎖後才可提取原代幣
 */
contract StakingVault is AccessControl, Pausable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant DEPOSITOR_ROLE = keccak256("DEPOSITOR_ROLE");

    // 精度因子
    uint256 public constant PRECISION = 1e18;

    // 質押代幣（HouseFrac 或 LandFrac）
    IERC20 public immutable stakingToken;

    // 獎勵代幣（sHFToken 或 sLFToken）
    IERC20 public immutable rewardToken;

    // KYC 門控
    IBasicKYCGate public immutable kycGate;

    // 鎖期參數
    uint256 public lockMinMonths;
    uint256 public lockMaxMonths;

    // 收益累積指數
    uint256 public accRewardPerShare; // 乘以 PRECISION

    // 總質押量
    uint256 public totalStaked;

    // 用戶質押資訊
    struct UserStake {
        uint256 amount;         // 質押數量
        uint256 lockedUntil;    // 解鎖時間戳
        uint256 rewardDebt;     // 收益債務
        uint256 lockMonths;     // 鎖定期（月）
    }
    mapping(address => UserStake) public stakes;

    // 事件
    event Staked(address indexed user, uint256 amount, uint256 unlockTime, uint256 lockMonths);
    event Withdrawn(address indexed user, uint256 amount);
    event RewardClaimed(address indexed user, uint256 amount);
    event RevenueInjected(address indexed token, uint256 amount, uint256 accRewardPerShare);
    event LockPeriodUpdated(uint256 minMonths, uint256 maxMonths);
    event ExemptAddressSet(address indexed account, bool exempt);

    // 豁免地址（獎勵代幣免手續費）
    mapping(address => bool) public isExempt;

    /**
     * @dev 建構子
     * @param stakingToken_ 質押代幣地址
     * @param rewardToken_ 獎勵代幣地址
     * @param kycGate_ KYC 門控地址
     * @param lockMinMonths_ 最短鎖期（月）
     * @param lockMaxMonths_ 最長鎖期（月）
     * @param admin 管理員地址
     */
    constructor(
        address stakingToken_,
        address rewardToken_,
        address kycGate_,
        uint256 lockMinMonths_,
        uint256 lockMaxMonths_,
        address admin
    ) {
        require(stakingToken_ != address(0), "Invalid staking token");
        require(rewardToken_ != address(0), "Invalid reward token");
        require(kycGate_ != address(0), "Invalid KYC gate");
        require(lockMinMonths_ > 0, "Invalid min lock period");
        require(lockMaxMonths_ > lockMinMonths_, "Max must be > min");
        require(admin != address(0), "Invalid admin");

        stakingToken = IERC20(stakingToken_);
        rewardToken = IERC20(rewardToken_);
        kycGate = IBasicKYCGate(kycGate_);
        lockMinMonths = lockMinMonths_;
        lockMaxMonths = lockMaxMonths_;

        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(ADMIN_ROLE, admin);
        _grantRole(DEPOSITOR_ROLE, admin);
    }

    /**
     * @dev 質押代幣
     * @param amount 質押數量
     * @param months 鎖定期（月）
     */
    function deposit(uint256 amount, uint256 months) 
        external 
        whenNotPaused 
        nonReentrant 
    {
        require(amount > 0, "Amount must be > 0");
        require(months >= lockMinMonths && months <= lockMaxMonths, "Invalid lock period");
        require(kycGate.isKYC(msg.sender), "KYC required");

        UserStake storage userStake = stakes[msg.sender];

        // 如果已有質押，先領取收益
        if (userStake.amount > 0) {
            _claim();
        }

        // 轉入質押代幣
        stakingToken.safeTransferFrom(msg.sender, address(this), amount);

        // 更新狀態
        uint256 unlockTime = block.timestamp + (months * 30 days); // 簡化：每月 = 30 天
        
        userStake.amount += amount;
        userStake.lockedUntil = unlockTime;
        userStake.lockMonths = months;
        userStake.rewardDebt = (userStake.amount * accRewardPerShare) / PRECISION;

        totalStaked += amount;

        emit Staked(msg.sender, amount, unlockTime, months);
    }

    /**
     * @dev 提取質押代幣
     * @param amount 提取數量（0 表示全部）
     */
    function withdraw(uint256 amount) external whenNotPaused nonReentrant {
        UserStake storage userStake = stakes[msg.sender];
        require(userStake.amount > 0, "No stake");
        require(block.timestamp >= userStake.lockedUntil, "Still locked");
        require(kycGate.isKYC(msg.sender), "KYC required");

        // 先領取收益
        _claim();

        // 計算提取量
        uint256 withdrawAmount = amount == 0 ? userStake.amount : amount;
        require(withdrawAmount > 0 && withdrawAmount <= userStake.amount, "Invalid amount");

        // 更新狀態
        userStake.amount -= withdrawAmount;
        userStake.rewardDebt = (userStake.amount * accRewardPerShare) / PRECISION;

        totalStaked -= withdrawAmount;

        // 如果全部提取，清除鎖定資訊
        if (userStake.amount == 0) {
            userStake.lockedUntil = 0;
            userStake.lockMonths = 0;
        }

        // 轉出代幣
        stakingToken.safeTransfer(msg.sender, withdrawAmount);

        emit Withdrawn(msg.sender, withdrawAmount);
    }

    /**
     * @dev 領取獎勵
     */
    function claim() external whenNotPaused nonReentrant {
        require(kycGate.isKYC(msg.sender), "KYC required");
        _claim();
    }

    /**
     * @dev 內部領取邏輯
     */
    function _claim() internal {
        UserStake storage userStake = stakes[msg.sender];
        
        if (userStake.amount == 0) {
            return;
        }

        // 計算待領收益
        uint256 pending = (userStake.amount * accRewardPerShare) / PRECISION - userStake.rewardDebt;

        if (pending > 0) {
            // 更新債務
            userStake.rewardDebt = (userStake.amount * accRewardPerShare) / PRECISION;

            // 鑄造獎勵代幣
            // 調用 rewardToken 的 mint 函數（sHFToken/sLFToken 繼承自 KYCERC20）
            (bool success,) = address(rewardToken).call(
                abi.encodeWithSignature("mint(address,uint256)", msg.sender, pending)
            );
            require(success, "Mint failed");

            emit RewardClaimed(msg.sender, pending);
        }
    }

    /**
     * @dev 注入收益（僅 DEPOSITOR_ROLE）
     * @param amount 注入數量（預先轉入合約的獎勵代幣）
     */
    function notifyRewardAmount(uint256 amount) 
        external 
        onlyRole(DEPOSITOR_ROLE) 
        whenNotPaused 
        nonReentrant 
    {
        require(amount > 0, "Amount must be > 0");
        require(totalStaked > 0, "No stake");

        // 更新累積收益指數
        accRewardPerShare += (amount * PRECISION) / totalStaked;

        emit RevenueInjected(address(rewardToken), amount, accRewardPerShare);
    }

    /**
     * @dev 查詢待領收益
     */
    function pendingReward(address user) external view returns (uint256) {
        UserStake memory userStake = stakes[user];
        
        if (userStake.amount == 0) {
            return 0;
        }

        return (userStake.amount * accRewardPerShare) / PRECISION - userStake.rewardDebt;
    }

    /**
     * @dev 設定鎖期參數
     */
    function setLockPeriod(uint256 minMonths, uint256 maxMonths) external onlyRole(ADMIN_ROLE) {
        require(minMonths > 0, "Invalid min");
        require(maxMonths > minMonths, "Max must be > min");
        lockMinMonths = minMonths;
        lockMaxMonths = maxMonths;
        emit LockPeriodUpdated(minMonths, maxMonths);
    }

    /**
     * @dev 設定豁免地址（獎勵代幣免手續費）
     */
    function setExemptAddress(address account, bool exempt) external onlyRole(ADMIN_ROLE) {
        require(account != address(0), "Invalid account");
        isExempt[account] = exempt;
        emit ExemptAddressSet(account, exempt);
    }

    /**
     * @dev 查詢用戶完整資訊
     */
    function getUserInfo(address user) external view returns (
        uint256 amount,
        uint256 lockedUntil,
        uint256 rewardDebt,
        uint256 lockMonths,
        uint256 pending
    ) {
        UserStake memory userStake = stakes[user];
        return (
            userStake.amount,
            userStake.lockedUntil,
            userStake.rewardDebt,
            userStake.lockMonths,
            this.pendingReward(user)
        );
    }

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
     * @dev 緊急提取（僅管理員）
     */
    function emergencyWithdraw(address token, address to, uint256 amount) 
        external 
        onlyRole(DEFAULT_ADMIN_ROLE) 
    {
        require(to != address(0), "Invalid recipient");
        
        if (token == address(0)) {
            // ETH
            (bool success,) = to.call{value: amount}("");
            require(success, "ETH transfer failed");
        } else {
            // ERC20
            IERC20(token).safeTransfer(to, amount);
        }
    }
}

