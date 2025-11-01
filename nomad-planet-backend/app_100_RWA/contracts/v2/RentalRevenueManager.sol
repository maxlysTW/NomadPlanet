// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./Treasury.sol";
import "./staking/StakingVaultV2.sol";

/**
 * @title RentalRevenueManager
 * @dev 租金收益管理器 - 手動匯入資金並自動分配到質押池
 * 
 * 分配比例：
 * - HOUSE 池：80%
 * - LAND 池：15%
 * - 平台保留：5%
 */
contract RentalRevenueManager is AccessControl, ReentrancyGuard {
    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");
    bytes32 public constant REWARDER_ROLE = keccak256("REWARDER_ROLE");
    
    // 分配比例（基數 1000）
    uint256 public constant HOUSE_ALLOCATION = 800;  // 80%
    uint256 public constant LAND_ALLOCATION = 150;  // 15%
    uint256 public constant PLATFORM_ALLOCATION = 50; // 5%
    uint256 private constant TOTAL_RATIO = 1000;
    
    Treasury public immutable treasury;
    StakingVaultV2 public immutable houseStakingVault;
    StakingVaultV2 public immutable landStakingVault;
    
    // 收益記錄結構
    struct RevenueRecord {
        uint256 nftId;
        uint8 assetType;      // 0 = HOUSE, 1 = LAND
        uint256 amount;
        uint256 timestamp;
        string reason;
        address recordedBy;
    }
    
    // 每個 NFT 的租金歷史
    mapping(uint256 => RevenueRecord[]) public revenueHistory;
    
    // 總統計
    uint256 public totalRevenueRecorded;
    uint256 public totalHouseAllocation;
    uint256 public totalLandAllocation;
    uint256 public totalPlatformAllocation;
    
    event RevenueRecorded(uint8 indexed assetType, uint256 indexed nftId, uint256 amount, string reason);
    event RevenueDistributed(uint256 totalAmount, uint256 houseAmount, uint256 landAmount, uint256 platformAmount);
    
    constructor(
        address treasury_,
        address payable houseVault_,
        address payable landVault_,
        address admin
    ) {
        require(treasury_ != address(0), "Invalid treasury");
        require(houseVault_ != address(0), "Invalid house vault");
        require(landVault_ != address(0), "Invalid land vault");
        require(admin != address(0), "Invalid admin");
        
        treasury = Treasury(payable(treasury_));
        houseStakingVault = StakingVaultV2(houseVault_);
        landStakingVault = StakingVaultV2(landVault_);
        
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(OPERATOR_ROLE, admin);
        _grantRole(REWARDER_ROLE, admin);
    }
    
    /**
     * @dev 接收並記錄租金收益（僅 OPERATOR_ROLE）
     * @param nftId NFT ID
     * @param assetType 0 = HOUSE, 1 = LAND
     * @param reason 收益原因
     */
    function recordRentalRevenue(
        uint256 nftId,
        uint8 assetType,
        string calldata reason
    ) external payable onlyRole(OPERATOR_ROLE) nonReentrant {
        require(msg.value > 0, "No ETH sent");
        require(assetType <= 1, "Invalid asset type");
        
        // 計算分配
        uint256 houseAmount = (msg.value * HOUSE_ALLOCATION) / TOTAL_RATIO;
        uint256 landAmount = (msg.value * LAND_ALLOCATION) / TOTAL_RATIO;
        uint256 platformAmount = msg.value - houseAmount - landAmount;
        
        // 轉移到質押池
        if (houseAmount > 0) {
            // 將 ETH 轉到質押池，然後通知分配
            (bool success1,) = payable(address(houseStakingVault)).call{value: houseAmount}("");
            require(success1, "House vault transfer failed");
            
            houseStakingVault.notifyRewardAmount(houseAmount);
            totalHouseAllocation += houseAmount;
        }
        
        if (landAmount > 0) {
            (bool success2,) = payable(address(landStakingVault)).call{value: landAmount}("");
            require(success2, "Land vault transfer failed");
            
            landStakingVault.notifyRewardAmount(landAmount);
            totalLandAllocation += landAmount;
        }
        
        // 記錄收益
        RevenueRecord memory record = RevenueRecord({
            nftId: nftId,
            assetType: assetType,
            amount: msg.value,
            timestamp: block.timestamp,
            reason: reason,
            recordedBy: msg.sender
        });
        
        revenueHistory[nftId].push(record);
        totalRevenueRecorded += msg.value;
        totalPlatformAllocation += platformAmount;
        
        emit RevenueRecorded(assetType, nftId, msg.value, reason);
        emit RevenueDistributed(msg.value, houseAmount, landAmount, platformAmount);
    }
    
    /**
     * @dev 批量記錄租金
     */
    function recordBatchRentals(
        uint256[] calldata nftIds,
        uint8[] calldata assetTypes,
        string[] calldata reasons,
        uint256[] calldata amounts
    ) external payable onlyRole(OPERATOR_ROLE) nonReentrant {
        require(
            nftIds.length == assetTypes.length && 
            nftIds.length == reasons.length &&
            nftIds.length == amounts.length,
            "Array length mismatch"
        );
        
        // 計算總金額
        uint256 totalAmount = 0;
        for (uint256 i = 0; i < amounts.length; i++) {
            totalAmount += amounts[i];
        }
        
        require(msg.value >= totalAmount, "Insufficient ETH");
        
        // 分配總金額
        uint256 houseAmount = (msg.value * HOUSE_ALLOCATION) / TOTAL_RATIO;
        uint256 landAmount = (msg.value * LAND_ALLOCATION) / TOTAL_RATIO;
        uint256 platformAmount = msg.value - houseAmount - landAmount;
        
        // 轉移到質押池
        if (houseAmount > 0) {
            (bool success1,) = payable(address(houseStakingVault)).call{value: houseAmount}("");
            require(success1, "House vault transfer failed");
            
            houseStakingVault.notifyRewardAmount(houseAmount);
            totalHouseAllocation += houseAmount;
        }
        
        if (landAmount > 0) {
            (bool success2,) = payable(address(landStakingVault)).call{value: landAmount}("");
            require(success2, "Land vault transfer failed");
            
            landStakingVault.notifyRewardAmount(landAmount);
            totalLandAllocation += landAmount;
        }
        
        // 記錄每筆收益
        for (uint256 i = 0; i < nftIds.length; i++) {
            RevenueRecord memory record = RevenueRecord({
                nftId: nftIds[i],
                assetType: assetTypes[i],
                amount: amounts[i],
                timestamp: block.timestamp,
                reason: reasons[i],
                recordedBy: msg.sender
            });
            
            revenueHistory[nftIds[i]].push(record);
        }
        
        totalRevenueRecorded += msg.value;
        totalPlatformAllocation += platformAmount;
        
        emit RevenueRecorded(assetTypes[0], nftIds[0], msg.value, reasons[0]);
        emit RevenueDistributed(msg.value, houseAmount, landAmount, platformAmount);
    }
    
    /**
     * @dev 查詢收益歷史
     */
    function getRevenueHistory(uint256 nftId) 
        external 
        view 
        returns (RevenueRecord[] memory) 
    {
        return revenueHistory[nftId];
    }
    
    /**
     * @dev 注入單筆 ETH 到質押池（僅 REWARDER_ROLE）
     */
    function injectRewardToHouse() external payable onlyRole(REWARDER_ROLE) {
        require(msg.value > 0, "No ETH sent");
        
        // 先轉移 ETH 到質押池
        (bool success,) = payable(address(houseStakingVault)).call{value: msg.value}("");
        require(success, "House vault transfer failed");
        
        // 然後通知質押池分配收益（需要 RentalRevenueManager 有 DEPOSITOR_ROLE）
        houseStakingVault.notifyRewardAmount(msg.value);
        
        totalHouseAllocation += msg.value;
    }
    
    function injectRewardToLand() external payable onlyRole(REWARDER_ROLE) {
        require(msg.value > 0, "No ETH sent");
        
        // 先轉移 ETH 到質押池
        (bool success,) = payable(address(landStakingVault)).call{value: msg.value}("");
        require(success, "Land vault transfer failed");
        
        // 然後通知質押池分配收益（需要 RentalRevenueManager 有 DEPOSITOR_ROLE）
        landStakingVault.notifyRewardAmount(msg.value);
        
        totalLandAllocation += msg.value;
    }
    
    /**
     * @dev 接收 ETH
     */
    receive() external payable {
        // 允許接收 ETH
    }
}

