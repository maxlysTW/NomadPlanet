// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title BasicKYCGate
 * @dev 基礎 KYC 閘門 - 管理 KYC 通過名單，僅存 address + 到期時間
 */
contract BasicKYCGate is AccessControl {
    // 角色定義
    bytes32 public constant KYC_ADMIN_ROLE = keccak256("KYC_ADMIN_ROLE");
    
    // KYC 狀態結構
    struct KYCStatus {
        bool isKYCed;      // 是否通過 KYC
        uint256 expiry;    // 到期時間（時間戳）
    }
    
    // 用戶 KYC 狀態映射
    mapping(address => KYCStatus) public kycStatus;
    
    // 事件
    event KYCGranted(address indexed user, uint256 expiry);
    event KYCRevoked(address indexed user);
    event KYCExpired(address indexed user, uint256 expiry);
    
    /**
     * @dev 構造函數
     * @param admin 管理員地址
     * @param kycAdmin KYC 管理員地址
     */
    constructor(address admin, address kycAdmin) {
        require(admin != address(0), "Invalid admin");
        require(kycAdmin != address(0), "Invalid KYC admin");
        
        // 設置角色
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(KYC_ADMIN_ROLE, kycAdmin);
        
        // 管理員自動擁有 KYC 權限
        kycStatus[admin] = KYCStatus({
            isKYCed: true,
            expiry: type(uint256).max // 永不過期
        });
        
        emit KYCGranted(admin, type(uint256).max);
    }
    
    /**
     * @dev 檢查用戶是否通過 KYC
     * @param user 用戶地址
     * @return 是否通過 KYC（包含未過期檢查）
     */
    function isKYC(address user) external view returns (bool) {
        KYCStatus memory status = kycStatus[user];
        
        // 檢查是否通過 KYC 且未過期
        return status.isKYCed && status.expiry > block.timestamp;
    }
    
    /**
     * @dev 檢查用戶 KYC 狀態（詳細）
     * @param user 用戶地址
     * @return isKYCed 是否通過 KYC
     * @return expiry 到期時間
     * @return isValid 是否有效（未過期）
     */
    function getKYCStatus(address user) external view returns (
        bool isKYCed,
        uint256 expiry,
        bool isValid
    ) {
        KYCStatus memory status = kycStatus[user];
        isKYCed = status.isKYCed;
        expiry = status.expiry;
        isValid = status.isKYCed && status.expiry > block.timestamp;
    }
    
    /**
     * @dev 授予用戶 KYC（單個）
     * @param user 用戶地址
     * @param duration 有效期（秒）
     */
    function grantKYC(address user, uint256 duration) external onlyRole(KYC_ADMIN_ROLE) {
        require(user != address(0), "Invalid user");
        require(duration > 0, "Invalid duration");
        
        uint256 expiry = block.timestamp + duration;
        
        kycStatus[user] = KYCStatus({
            isKYCed: true,
            expiry: expiry
        });
        
        emit KYCGranted(user, expiry);
    }
    
    /**
     * @dev 批量授予 KYC
     * @param users 用戶地址陣列
     * @param duration 有效期（秒）
     */
    function grantKYCMany(address[] calldata users, uint256 duration) external onlyRole(KYC_ADMIN_ROLE) {
        require(users.length > 0, "Empty users array");
        require(duration > 0, "Invalid duration");
        
        uint256 expiry = block.timestamp + duration;
        
        for (uint256 i = 0; i < users.length; i++) {
            address user = users[i];
            require(user != address(0), "Invalid user");
            
            kycStatus[user] = KYCStatus({
                isKYCed: true,
                expiry: expiry
            });
            
            emit KYCGranted(user, expiry);
        }
    }
    
    /**
     * @dev 撤銷用戶 KYC
     * @param user 用戶地址
     */
    function revokeKYC(address user) external onlyRole(KYC_ADMIN_ROLE) {
        require(user != address(0), "Invalid user");
        
        kycStatus[user] = KYCStatus({
            isKYCed: false,
            expiry: 0
        });
        
        emit KYCRevoked(user);
    }
    
    /**
     * @dev 批量撤銷 KYC
     * @param users 用戶地址陣列
     */
    function revokeKYCMany(address[] calldata users) external onlyRole(KYC_ADMIN_ROLE) {
        require(users.length > 0, "Empty users array");
        
        for (uint256 i = 0; i < users.length; i++) {
            address user = users[i];
            require(user != address(0), "Invalid user");
            
            kycStatus[user] = KYCStatus({
                isKYCed: false,
                expiry: 0
            });
            
            emit KYCRevoked(user);
        }
    }
    
    /**
     * @dev 更新 KYC 到期時間
     * @param user 用戶地址
     * @param newExpiry 新的到期時間
     */
    function updateKYCExpiry(address user, uint256 newExpiry) external onlyRole(KYC_ADMIN_ROLE) {
        require(user != address(0), "Invalid user");
        require(kycStatus[user].isKYCed, "User not KYCed");
        
        kycStatus[user].expiry = newExpiry;
        
        emit KYCGranted(user, newExpiry);
    }
    
    /**
     * @dev 獲取當前時間戳（用於測試）
     */
    function getCurrentTime() external view returns (uint256) {
        return block.timestamp;
    }
    
    /**
     * @dev 檢查角色（用於前端）
     */
    function hasKYCRole(address account) external view returns (bool) {
        return hasRole(KYC_ADMIN_ROLE, account);
    }
    
    /**
     * @dev 檢查管理員角色（用於前端）
     */
    function hasAdminRole(address account) external view returns (bool) {
        return hasRole(DEFAULT_ADMIN_ROLE, account);
    }
}
