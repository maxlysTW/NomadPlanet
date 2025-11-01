// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "./AssetVaultV2.sol";
import "./FractionTokenV2.sol";
import "./AssetRegistry721.sol";

/**
 * @title VaultFactory
 * @dev 創建 Vault 和碎片代幣的工廠合約
 */
contract VaultFactory is AccessControl, ReentrancyGuard, Pausable {
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");

    // 資產類型的單位價格（每份名目成本）
    mapping(bytes32 => uint256) public unitPriceWei;
    
    // 資產註冊表合約
    AssetRegistry721 public immutable registry;
    
    // Vault 實作地址（用於 minimal proxy）
    address public vaultImplementation;

    // 記錄已創建的 Vault
    mapping(uint256 => address) public vaults;
    mapping(uint256 => address) public fractionTokens;

    // 事件
    event VaultCreated(
        uint256 indexed tokenId,
        address vault,
        address fractionToken,
        uint256 supply
    );
    
    event UnitPriceUpdated(bytes32 indexed assetType, uint256 price);
    event VaultImplementationUpdated(address indexed oldImpl, address indexed newImpl);

    /**
     * @dev 構造函數
     */
    constructor(address registry_) {
        require(registry_ != address(0), "Invalid registry");
        registry = AssetRegistry721(registry_);
        
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
        _grantRole(OPERATOR_ROLE, msg.sender);
    }

    /**
     * @dev 設定資產類型的單位價格
     */
    function setUnitPrice(bytes32 assetType, uint256 priceWei) 
        external 
        onlyRole(ADMIN_ROLE) 
    {
        require(priceWei > 0, "Price must be > 0");
        unitPriceWei[assetType] = priceWei;
        emit UnitPriceUpdated(assetType, priceWei);
    }

    /**
     * @dev 設定 Vault 實作地址
     */
    function setVaultImplementation(address impl) external onlyRole(ADMIN_ROLE) {
        require(impl != address(0), "Invalid implementation");
        address old = vaultImplementation;
        vaultImplementation = impl;
        emit VaultImplementationUpdated(old, impl);
    }

    /**
     * @dev 碎片化資產
     * @param tokenId NFT Token ID
     */
    function fractionalize(uint256 tokenId) 
        external 
        onlyRole(OPERATOR_ROLE)
        whenNotPaused
        nonReentrant
        returns (address vault, address fractionToken, uint256 supply)
    {
        // 檢查資產是否存在且未碎片化
        (
            bytes32 assetType,
            uint256 costWei,
            address existingVault,
            ,
            bool fractionalized
        ) = registry.getAsset(tokenId);
        
        require(!fractionalized, "Already fractionalized");
        require(existingVault == address(0), "Vault already exists");
        
        // 計算碎片供給（以個為單位，然後轉換為 Wei）
        supply = _calcSupply(assetType, costWei) * 10**18;
        
        // 創建 FractionToken
        string memory tokenName = string(abi.encodePacked(
            _assetTypeString(assetType),
            " #",
            _uint2str(tokenId)
        ));
        string memory tokenSymbol = string(abi.encodePacked(
            "f",
            _assetTypeString(assetType),
            _uint2str(tokenId)
        ));
        
        // 創建 Vault
        vault = address(new AssetVaultV2());
        
        // 創建碎片代幣
        fractionToken = address(new FractionTokenV2(
            tokenName,
            tokenSymbol,
            tokenId,
            address(registry),
            vault,
            supply
        ));
        
        // 初始化 Vault
        AssetVaultV2(payable(vault)).initialize(
            address(registry),
            tokenId,
            fractionToken,
            tokenId  // projectId 使用 tokenId
        );
        
        // 獲取原始 NFT 擁有者
        address originalOwner = registry.ownerOf(tokenId);
        
        // 將 NFT 轉移到 Vault
        registry.safeTransferFrom(originalOwner, vault, tokenId);
        
        // 在 Registry 中綁定
        registry.bindVault(tokenId, vault, fractionToken, supply);
        
        // 將碎片代幣從 Factory 轉移給原始擁有者
        // 現在 Factory 擁有碎片代幣，可以直接轉移
        IERC20(fractionToken).transfer(originalOwner, supply);
        
        // 記錄
        vaults[tokenId] = vault;
        fractionTokens[tokenId] = fractionToken;
        
        emit VaultCreated(tokenId, vault, fractionToken, supply);
        
        return (vault, fractionToken, supply);
    }

    /**
     * @dev 計算碎片供給（基於成本和單位價格）
     */
    function _calcSupply(bytes32 assetType, uint256 costWei) 
        internal 
        view 
        returns (uint256 supply) 
    {
        uint256 unitPrice = unitPriceWei[assetType];
        require(unitPrice > 0, "Unit price not set");
        
        // 計算碎片數量：成本 / 單位價格
        // 使用 Solidity 的除法，會自動向下取整
        supply = costWei / unitPrice;
        require(supply > 0, "Supply cannot be 0");
        
        return supply;
    }

    /**
     * @dev 獲取資產類型字符串
     */
    function _assetTypeString(bytes32 assetType) internal pure returns (string memory) {
        // 使用硬編碼的 keccak256 值，與 AssetRegistry721 中的常量一致
        bytes32 LAND_TYPE = keccak256("LAND");
        bytes32 HOUSE_TYPE = keccak256("HOUSE");
        
        if (assetType == LAND_TYPE) {
            return "LAND";
        } else if (assetType == HOUSE_TYPE) {
            return "HOUSE";
        }
        return "UNKNOWN";
    }

    /**
     * @dev uint 轉字符串
     */
    function _uint2str(uint256 value) internal pure returns (string memory) {
        if (value == 0) {
            return "0";
        }
        uint256 temp = value;
        uint256 digits;
        while (temp != 0) {
            digits++;
            temp /= 10;
        }
        bytes memory buffer = new bytes(digits);
        while (value != 0) {
            digits -= 1;
            buffer[digits] = bytes1(uint8(48 + uint256(value % 10)));
            value /= 10;
        }
        return string(buffer);
    }

    /**
     * @dev 暫停/恢復
     */
    function pause() external onlyRole(ADMIN_ROLE) {
        _pause();
    }

    function unpause() external onlyRole(ADMIN_ROLE) {
        _unpause();
    }
}

