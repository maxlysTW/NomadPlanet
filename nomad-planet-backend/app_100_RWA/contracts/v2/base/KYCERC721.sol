// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "./IBasicKYCGate.sol";

/**
 * @title KYCERC721
 * @dev 帶 KYC 檢查的 ERC721 基類
 * 
 * 所有轉移操作（轉移、鑄造、銷毀）都會檢查發送方和接收方的 KYC 狀態
 * 系統合約地址可設為豁免，避免內部操作被 KYC 攔截
 */
abstract contract KYCERC721 is ERC721, AccessControl {
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");

    // KYC 門控合約
    IBasicKYCGate public kycGate;

    // 豁免地址白名單（系統合約無需 KYC 檢查）
    mapping(address => bool) public isExempt;

    // 是否啟用 KYC 檢查
    bool public kycEnabled;

    // 事件
    event KYCGateUpdated(address indexed oldGate, address indexed newGate);
    event KYCEnabledUpdated(bool enabled);
    event ExemptAddressSet(address indexed account, bool exempt);

    /**
     * @dev 建構子
     * @param name_ NFT 名稱
     * @param symbol_ NFT 符號
     * @param kycGateAddress KYC 門控合約地址
     * @param admin 管理員地址
     */
    constructor(
        string memory name_,
        string memory symbol_,
        address kycGateAddress,
        address admin
    ) ERC721(name_, symbol_) {
        require(kycGateAddress != address(0), "Invalid KYC gate");
        require(admin != address(0), "Invalid admin");

        kycGate = IBasicKYCGate(kycGateAddress);
        kycEnabled = true;

        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(ADMIN_ROLE, admin);
        _grantRole(MINTER_ROLE, admin);
        _grantRole(PAUSER_ROLE, admin);
    }

    /**
     * @dev 設定 KYC 門控合約
     */
    function setKYCGate(address newGate) external onlyRole(ADMIN_ROLE) {
        require(newGate != address(0), "Invalid gate");
        address oldGate = address(kycGate);
        kycGate = IBasicKYCGate(newGate);
        emit KYCGateUpdated(oldGate, newGate);
    }

    /**
     * @dev 啟用/禁用 KYC 檢查
     */
    function setKYCEnabled(bool enabled) external onlyRole(ADMIN_ROLE) {
        kycEnabled = enabled;
        emit KYCEnabledUpdated(enabled);
    }

    /**
     * @dev 設定豁免地址（僅管理員）
     */
    function setExempt(address account, bool exempt) external onlyRole(ADMIN_ROLE) {
        require(account != address(0), "Invalid account");
        isExempt[account] = exempt;
        emit ExemptAddressSet(account, exempt);
    }

    /**
     * @dev 批量設定豁免地址
     */
    function batchSetExempt(address[] calldata accounts, bool exempt) external onlyRole(ADMIN_ROLE) {
        for (uint256 i = 0; i < accounts.length; i++) {
            require(accounts[i] != address(0), "Invalid account");
            isExempt[accounts[i]] = exempt;
            emit ExemptAddressSet(accounts[i], exempt);
        }
    }

    /**
     * @dev 檢查 KYC 狀態
     */
    function _checkKYC(address account) internal view {
        if (!kycEnabled) {
            return;
        }

        // 豁免地址無需檢查
        if (isExempt[account]) {
            return;
        }

        // 零地址（鑄造/銷毀）無需檢查
        if (account == address(0)) {
            return;
        }

        // 檢查 KYC 狀態
        require(kycGate.isKYC(account), "KYC required");
    }

    /**
     * @dev 覆寫 _update 以加入 KYC 檢查
     */
    function _update(address to, uint256 tokenId, address auth) internal virtual override returns (address) {
        address from = ownerOf(tokenId); // 可能為 address(0)（鑄造）

        // 檢查發送方 KYC（非鑄造）
        if (from != address(0)) {
            // 檢查調用者是否為豁免地址（系統內部調用）
            if (!isExempt[msg.sender]) {
                _checkKYC(from);
            }
        }

        // 檢查接收方 KYC（非銷毀）
        if (to != address(0)) {
            // 檢查調用者是否為豁免地址（系統內部調用）
            if (!isExempt[msg.sender]) {
                _checkKYC(to);
            }
        }

        return super._update(to, tokenId, auth);
    }

    /**
     * @dev 覆寫 supportsInterface 以支援多重繼承
     */
    function supportsInterface(bytes4 interfaceId) public view virtual override(ERC721, AccessControl) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}

