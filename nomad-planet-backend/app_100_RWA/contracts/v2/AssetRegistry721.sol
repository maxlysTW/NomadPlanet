// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title AssetRegistry721
 * @dev RWA 資產註冊表 - 每個標案（LAND/HOUSE）對應一枚 ERC-721 NFT
 */
contract AssetRegistry721 is ERC721, ERC721URIStorage, AccessControl, Pausable, ReentrancyGuard {
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");

    // 資產類型
    bytes32 public constant ASSET_TYPE_LAND = keccak256("LAND");
    bytes32 public constant ASSET_TYPE_HOUSE = keccak256("HOUSE");

    // 資產資訊結構
    struct AssetInfo {
        bytes32 assetType;      // 資產類型（LAND 或 HOUSE）
        uint256 costWei;        // 標案成本（Wei）
        address vault;          // 對應的 Vault 地址
        address fractionToken;  // 碎片 ERC-20 地址
        bool fractionalized;    // 是否已碎片化
        uint256 createdAt;      // 創建時間
    }

    // 狀態變數
    uint256 private _nextTokenId;
    mapping(uint256 => AssetInfo) private _assets;
    address public vaultFactory;

    // 事件
    event AssetMinted(
        uint256 indexed tokenId,
        bytes32 assetType,
        uint256 costWei,
        string uri,
        address indexed owner
    );

    event AssetVaultBound(
        uint256 indexed tokenId,
        address vault,
        address fractionToken,
        uint256 supply
    );

    event VaultFactoryUpdated(address indexed oldFactory, address indexed newFactory);

    /**
     * @dev 構造函數
     */
    constructor() ERC721("RWA Asset Registry", "RWAR") {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);
        _grantRole(PAUSER_ROLE, msg.sender);
    }

    /**
     * @dev 設定 VaultFactory 地址
     */
    function setVaultFactory(address factory) external onlyRole(ADMIN_ROLE) {
        require(factory != address(0), "Invalid factory");
        address old = vaultFactory;
        vaultFactory = factory;
        emit VaultFactoryUpdated(old, factory);
    }

    /**
     * @dev 鑄造資產 NFT
     * @param to 接收者地址
     * @param uri 元數據 URI
     * @param assetType 資產類型（LAND 或 HOUSE）
     * @param costWei 標案成本
     */
    function mintAsset(
        address to,
        string calldata uri,
        bytes32 assetType,
        uint256 costWei
    ) external onlyRole(MINTER_ROLE) whenNotPaused nonReentrant returns (uint256) {
        require(
            assetType == ASSET_TYPE_LAND || assetType == ASSET_TYPE_HOUSE,
            "Invalid asset type"
        );
        require(costWei > 0, "Cost must be > 0");
        require(bytes(uri).length > 0, "URI required");

        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);

        _assets[tokenId] = AssetInfo({
            assetType: assetType,
            costWei: costWei,
            vault: address(0),
            fractionToken: address(0),
            fractionalized: false,
            createdAt: block.timestamp
        });

        emit AssetMinted(tokenId, assetType, costWei, uri, to);
        return tokenId;
    }

    /**
     * @dev 綁定 Vault 和碎片代幣（由 VaultFactory 調用）
     */
    function bindVault(
        uint256 tokenId,
        address vault,
        address fractionToken,
        uint256 supply
    ) external {
        require(msg.sender == vaultFactory, "Only factory");
        require(_ownerOf(tokenId) != address(0), "Token not exists");
        require(!_assets[tokenId].fractionalized, "Already fractionalized");
        require(vault != address(0) && fractionToken != address(0), "Invalid addresses");

        _assets[tokenId].vault = vault;
        _assets[tokenId].fractionToken = fractionToken;
        _assets[tokenId].fractionalized = true;

        emit AssetVaultBound(tokenId, vault, fractionToken, supply);
    }

    /**
     * @dev 獲取資產資訊
     */
    function getAsset(uint256 tokenId) external view returns (
        bytes32 assetType,
        uint256 costWei,
        address vault,
        address fractionToken,
        bool fractionalized
    ) {
        require(_ownerOf(tokenId) != address(0), "Token not exists");
        AssetInfo memory info = _assets[tokenId];
        return (
            info.assetType,
            info.costWei,
            info.vault,
            info.fractionToken,
            info.fractionalized
        );
    }

    /**
     * @dev 獲取完整資產資訊
     */
    function getAssetInfo(uint256 tokenId) external view returns (AssetInfo memory) {
        require(_ownerOf(tokenId) != address(0), "Token not exists");
        return _assets[tokenId];
    }

    /**
     * @dev 暫停/恢復
     */
    function pause() external onlyRole(PAUSER_ROLE) {
        _pause();
    }

    function unpause() external onlyRole(PAUSER_ROLE) {
        _unpause();
    }

    /**
     * @dev 獲取下一個 Token ID
     */
    function getNextTokenId() external view returns (uint256) {
        return _nextTokenId;
    }

    // 必需的覆寫
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage, AccessControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }

    function _update(address to, uint256 tokenId, address auth)
        internal
        override
        whenNotPaused
        returns (address)
    {
        return super._update(to, tokenId, auth);
    }
}

