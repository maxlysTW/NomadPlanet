// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721Receiver.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./BasicKYCGate.sol";
import "./RevenueSplitter.sol";

/**
 * @title AssetVaultV2
 * @dev 持有單一 NFT 資產的金庫（V2 版本 - 整合 RevenueSplitter）
 * 
 * 新增功能：
 * - 整合 RevenueSplitter 收益分配系統
 * - 支援 SPOD 收益自動分配
 * - 碎片轉移時自動同步收益份額
 */
contract AssetVaultV2 is IERC721Receiver, Ownable, ReentrancyGuard {
    // 資產資訊
    address public registry;
    uint256 public tokenId;
    address public fractionToken;
    
    // 贖回功能
    bool public redemptionEnabled;
    
    // KYC 閘門
    BasicKYCGate public kycGate;
    
    // 收益分配器
    RevenueSplitter public revenueSplitter;
    
    // 項目 ID（用於 RevenueSplitter）
    uint256 public projectId;
    
    // 收益池 ID（projectId + SPOD 地址）
    bytes32 public spodPoolId;
    
    // SPOD 代幣地址
    address public spodToken;
    
    // 初始化標記
    bool private _initialized;
    
    // 累積 SPOD 收益指數（從 RevenueSplitter 同步）
    uint256 public accSPODPerShare;

    // 事件
    event Initialized(address registry, uint256 tokenId, address fractionToken);
    event RedemptionEnabled(bool enabled);
    event Redeemed(address indexed redeemer, uint256 tokenId);
    event KYCGateUpdated(address indexed oldGate, address indexed newGate);
    event RevenueSplitterUpdated(address indexed splitter);
    event SPODPoolConfigured(bytes32 indexed poolId, address indexed spodToken);
    event SharesSynced(address indexed user, uint256 shares);
    event AccSPODPerShareUpdated(uint256 newValue);

    constructor() Ownable(msg.sender) {}

    /**
     * @dev 初始化（由 Factory 調用）
     */
    function initialize(
        address registry_,
        uint256 tokenId_,
        address fractionToken_,
        uint256 projectId_
    ) external {
        require(!_initialized, "Already initialized");
        require(registry_ != address(0), "Invalid registry");
        require(fractionToken_ != address(0), "Invalid token");
        
        registry = registry_;
        tokenId = tokenId_;
        fractionToken = fractionToken_;
        projectId = projectId_;
        _initialized = true;
        
        emit Initialized(registry_, tokenId_, fractionToken_);
    }

    /**
     * @dev 設定 KYC 閘門
     */
    function setKYCGate(address gate) external onlyOwner {
        require(gate != address(0), "Invalid gate");
        
        address oldGate = address(kycGate);
        kycGate = BasicKYCGate(gate);
        
        emit KYCGateUpdated(oldGate, gate);
    }
    
    /**
     * @dev 設定 RevenueSplitter
     */
    function setRevenueSplitter(address splitter) external onlyOwner {
        require(splitter != address(0), "Invalid splitter");
        revenueSplitter = RevenueSplitter(payable(splitter));
        emit RevenueSplitterUpdated(splitter);
    }
    
    /**
     * @dev 配置 SPOD 收益池
     */
    function configureSPODPool(address spodToken_) external onlyOwner {
        require(spodToken_ != address(0), "Invalid SPOD token");
        require(address(revenueSplitter) != address(0), "Splitter not set");
        
        spodToken = spodToken_;
        spodPoolId = keccak256(abi.encodePacked(projectId, spodToken_));
        
        // 同步 accSPODPerShare
        _syncAccSPODPerShare();
        
        emit SPODPoolConfigured(spodPoolId, spodToken_);
    }
    
    /**
     * @dev 同步累積 SPOD 收益指數
     */
    function syncAccSPODPerShare() external {
        _syncAccSPODPerShare();
    }
    
    /**
     * @dev 內部同步累積 SPOD 收益指數
     */
    function _syncAccSPODPerShare() internal {
        if (address(revenueSplitter) == address(0) || spodPoolId == bytes32(0)) {
            return;
        }
        
        (
            ,
            ,
            uint256 accRevenuePerShare,
            ,
            ,
        ) = revenueSplitter.getPoolInfo(spodPoolId);
        
        if (accRevenuePerShare != accSPODPerShare) {
            accSPODPerShare = accRevenuePerShare;
            emit AccSPODPerShareUpdated(accRevenuePerShare);
        }
    }
    
    /**
     * @dev 同步用戶碎片份額到 RevenueSplitter
     * @param user 用戶地址
     */
    function syncUserShares(address user) external nonReentrant {
        require(address(revenueSplitter) != address(0), "Splitter not set");
        require(spodPoolId != bytes32(0), "SPOD pool not configured");
        
        uint256 shares = IERC20(fractionToken).balanceOf(user);
        revenueSplitter.updateShares(spodPoolId, user, shares);
        
        emit SharesSynced(user, shares);
    }
    
    /**
     * @dev 批量同步用戶份額
     */
    function batchSyncUserShares(address[] calldata users) external nonReentrant {
        require(address(revenueSplitter) != address(0), "Splitter not set");
        require(spodPoolId != bytes32(0), "SPOD pool not configured");
        
        for (uint256 i = 0; i < users.length; i++) {
            uint256 shares = IERC20(fractionToken).balanceOf(users[i]);
            revenueSplitter.updateShares(spodPoolId, users[i], shares);
            emit SharesSynced(users[i], shares);
        }
    }

    /**
     * @dev KYC 檢查修飾符
     */
    modifier onlyKYC() {
        if (address(kycGate) != address(0)) {
            require(kycGate.isKYC(msg.sender), "KYC required");
        }
        _;
    }

    /**
     * @dev 獲取資產資訊
     */
    function asset() external view returns (address nft, uint256 id) {
        return (registry, tokenId);
    }

    /**
     * @dev 啟用/禁用贖回功能
     */
    function setRedemptionEnabled(bool enabled) external onlyOwner {
        redemptionEnabled = enabled;
        emit RedemptionEnabled(enabled);
    }

    /**
     * @dev 轉移碎片代幣（由 Factory 調用）
     */
    function transferFractionTokens(address to, uint256 amount) external onlyOwner {
        require(fractionToken != address(0), "Not initialized");
        require(to != address(0), "Invalid recipient");
        
        IERC20(fractionToken).transfer(to, amount);
        
        // 自動同步接收者的份額
        if (address(revenueSplitter) != address(0) && spodPoolId != bytes32(0)) {
            uint256 shares = IERC20(fractionToken).balanceOf(to);
            revenueSplitter.updateShares(spodPoolId, to, shares);
            emit SharesSynced(to, shares);
        }
    }

    /**
     * @dev 贖回 NFT（需要擁有所有碎片代幣）
     */
    function redeem() external nonReentrant onlyKYC {
        require(redemptionEnabled, "Redemption disabled");
        require(fractionToken != address(0), "Not initialized");
        
        IERC20 token = IERC20(fractionToken);
        uint256 totalSupply = token.totalSupply();
        uint256 balance = token.balanceOf(msg.sender);
        
        require(balance >= totalSupply, "Insufficient tokens");
        
        // 銷毀碎片代幣（轉移到金庫）
        require(
            token.transferFrom(msg.sender, address(this), totalSupply),
            "Transfer failed"
        );
        
        // 同步份額為 0
        if (address(revenueSplitter) != address(0) && spodPoolId != bytes32(0)) {
            revenueSplitter.updateShares(spodPoolId, msg.sender, 0);
            emit SharesSynced(msg.sender, 0);
        }
        
        // 轉移 NFT 給贖回者
        IERC721(registry).safeTransferFrom(address(this), msg.sender, tokenId);
        
        emit Redeemed(msg.sender, tokenId);
    }
    
    /**
     * @dev 查詢用戶待領取 SPOD 收益
     */
    function pendingSPOD(address user) external view returns (uint256) {
        if (address(revenueSplitter) == address(0) || spodPoolId == bytes32(0)) {
            return 0;
        }
        
        return revenueSplitter.pendingRevenue(spodPoolId, user);
    }
    
    /**
     * @dev 領取 SPOD 收益
     */
    function claimSPOD() external nonReentrant onlyKYC returns (uint256) {
        require(address(revenueSplitter) != address(0), "Splitter not set");
        require(spodPoolId != bytes32(0), "SPOD pool not configured");
        
        // 先同步份額
        uint256 shares = IERC20(fractionToken).balanceOf(msg.sender);
        revenueSplitter.updateShares(spodPoolId, msg.sender, shares);
        
        // 領取收益（RevenueSplitter 會在內部調用 claim）
        return revenueSplitter.claim(spodPoolId);
    }

    /**
     * @dev 接收 ERC721
     */
    function onERC721Received(
        address,
        address,
        uint256,
        bytes calldata
    ) external pure override returns (bytes4) {
        return this.onERC721Received.selector;
    }

    /**
     * @dev 緊急提取（僅擁有者）
     */
    function emergencyWithdraw(address token, address to, uint256 amount)
        external
        onlyOwner
    {
        require(to != address(0), "Invalid recipient");
        if (token == address(0)) {
            payable(to).transfer(amount);
        } else {
            IERC20(token).transfer(to, amount);
        }
    }
    
    /**
     * @dev 接收 ETH
     */
    receive() external payable {}
}


