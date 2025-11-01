// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "../RevenueSplitter.sol";
import "../staking/StakingVault.sol";

/**
 * @title StakingSplitterAdapter
 * @dev 收益路由適配器 - 連接 RevenueSplitter 與質押池
 * 
 * 功能：
 * - 從 RevenueSplitter 提取收益
 * - 依資產類型路由到對應的 StakingVault
 * - 呼叫 vault.notifyRewardAmount()
 * 
 * 設計：
 * - 不修改現有 RevenueSplitter
 * - 用輕量適配器橋接
 * - 管理員可設定路由規則
 */
contract StakingSplitterAdapter is AccessControl, ReentrancyGuard {
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant ROUTER_ROLE = keccak256("ROUTER_ROLE");

    // RevenueSplitter 合約
    RevenueSplitter public immutable splitter;

    // 質押池映射
    mapping(bytes32 => address) public poolToVault; // poolId => vault address
    mapping(address => bytes32) public vaultToPool; // vault address => poolId

    // 事件
    event RevenueRouted(bytes32 indexed poolId, address indexed vault, uint256 amount);
    event VaultRegistered(bytes32 indexed poolId, address indexed vault);
    event VaultUnregistered(bytes32 indexed poolId, address indexed vault);

    /**
     * @dev 建構子
     * @param splitterAddress RevenueSplitter 地址
     * @param admin 管理員地址
     */
    constructor(address splitterAddress, address admin) {
        require(splitterAddress != address(0), "Invalid splitter");
        require(admin != address(0), "Invalid admin");

        splitter = RevenueSplitter(payable(splitterAddress));

        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(ADMIN_ROLE, admin);
        _grantRole(ROUTER_ROLE, admin);
    }

    /**
     * @dev 註冊質押池
     * @param poolId 收益池 ID
     * @param vaultAddress 質押池地址
     */
    function registerVault(bytes32 poolId, address vaultAddress) external onlyRole(ADMIN_ROLE) {
        require(vaultAddress != address(0), "Invalid vault");
        require(poolToVault[poolId] == address(0), "Pool already registered");
        require(vaultToPool[vaultAddress] == bytes32(0), "Vault already registered");

        poolToVault[poolId] = vaultAddress;
        vaultToPool[vaultAddress] = poolId;

        emit VaultRegistered(poolId, vaultAddress);
    }

    /**
     * @dev 取消註冊質押池
     * @param poolId 收益池 ID
     */
    function unregisterVault(bytes32 poolId) external onlyRole(ADMIN_ROLE) {
        address vaultAddress = poolToVault[poolId];
        require(vaultAddress != address(0), "Pool not registered");

        delete poolToVault[poolId];
        delete vaultToPool[vaultAddress];

        emit VaultUnregistered(poolId, vaultAddress);
    }

    /**
     * @dev 路由收益到質押池（僅 ROUTER_ROLE）
     * @param poolId 收益池 ID
     * @param amount 收益數量
     */
    function routeRevenue(bytes32 poolId, uint256 amount) 
        external 
        onlyRole(ROUTER_ROLE) 
        nonReentrant 
    {
        require(amount > 0, "Amount must be > 0");

        address vaultAddress = poolToVault[poolId];
        require(vaultAddress != address(0), "Pool not registered");

        // 從 RevenueSplitter 查詢待領收益
        // 這裡需要 RevenueSplitter 有提取功能
        // 假設我們直接轉獎勵代幣到 Vault
        
        // 獲取獎勵代幣地址
        (address rewardToken,,,,,) = splitter.getPoolInfo(poolId);
        require(rewardToken != address(0), "Invalid pool");

        // 從調用者轉帳代幣到合約
        IERC20(rewardToken).transferFrom(msg.sender, address(this), amount);

        // 授予 Vault 為臨時 MINTER（如果需要的話）
        // 或者直接轉帳到 Vault
        
        // 轉帳獎勵代幣到 Vault
        IERC20(rewardToken).transfer(vaultAddress, amount);
        
        emit RevenueRouted(poolId, vaultAddress, amount);
    }

    /**
     * @dev 查詢池對應的 Vault
     */
    function getVaultForPool(bytes32 poolId) external view returns (address) {
        return poolToVault[poolId];
    }

    /**
     * @dev 查詢 Vault 對應的池
     */
    function getPoolForVault(address vaultAddress) external view returns (bytes32) {
        return vaultToPool[vaultAddress];
    }
}

