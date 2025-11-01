// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IBasicKYCGate
 * @dev KYC 門控介面，用於檢查地址是否通過 KYC 驗證
 */
interface IBasicKYCGate {
    /**
     * @dev 檢查地址是否通過 KYC 驗證
     * @param account 要檢查的地址
     * @return 如果地址通過 KYC 驗證則返回 true
     */
    function isKYC(address account) external view returns (bool);

    /**
     * @dev 授予地址 KYC 驗證
     * @param account 要授予的地址
     * @param duration 有效期限（秒）
     */
    function grantKYC(address account, uint256 duration) external;

    /**
     * @dev 撤銷地址的 KYC 驗證
     * @param account 要撤銷的地址
     */
    function revokeKYC(address account) external;

    /**
     * @dev 檢查地址的 KYC 到期時間
     * @param account 要檢查的地址
     * @return KYC 到期時間戳（0 表示未通過或已過期）
     */
    function getKYCExpiry(address account) external view returns (uint256);
}

