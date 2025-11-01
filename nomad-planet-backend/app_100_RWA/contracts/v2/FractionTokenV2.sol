// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title FractionTokenV2
 * @dev 碎片代幣 - 支援 Snapshot、Permit
 */
contract FractionTokenV2 is ERC20, ERC20Permit, Ownable, Pausable {
    // 快照結構
    struct Snapshot {
        uint256 id;
        mapping(address => uint256) balances;
        uint256 totalSupply;
    }
    
    // 快照計數器
    uint256 private _currentSnapshotId;
    
    // 快照映射 snapshotId => Snapshot
    mapping(uint256 => Snapshot) private _snapshots;
    
    // 用戶最後快照 ID
    mapping(address => uint256) private _lastSnapshotIds;
    // 綁定的 NFT Token ID
    uint256 public immutable projectId;
    
    // NFT 合約地址
    address public immutable nftContract;
    
    // Vault 地址
    address public immutable vault;
    
    // KYC 檢查器（可選）
    address public kycVerifier;
    
    // 是否啟用 KYC 檢查
    bool public kycEnabled;

    // 事件
    event KYCVerifierUpdated(address indexed oldVerifier, address indexed newVerifier);
    event KYCEnabledUpdated(bool enabled);

    /**
     * @dev 構造函數
     */
    constructor(
        string memory name_,
        string memory symbol_,
        uint256 projectId_,
        address nftContract_,
        address vault_,
        uint256 initialSupply
    ) ERC20(name_, symbol_) ERC20Permit(name_) Ownable(msg.sender) {
        require(nftContract_ != address(0), "Invalid NFT");
        require(vault_ != address(0), "Invalid vault");
        
        projectId = projectId_;
        nftContract = nftContract_;
        vault = vault_;
        
        // 初始供給鑄造給 Factory（調用者）
        _mint(msg.sender, initialSupply);
    }

    /**
     * @dev 設定 KYC 驗證器
     */
    function setKYCVerifier(address verifier) external onlyOwner {
        address old = kycVerifier;
        kycVerifier = verifier;
        emit KYCVerifierUpdated(old, verifier);
    }

    /**
     * @dev 啟用/禁用 KYC 檢查
     */
    function setKYCEnabled(bool enabled) external onlyOwner {
        kycEnabled = enabled;
        emit KYCEnabledUpdated(enabled);
    }

    /**
     * @dev 創建快照（用於分潤計算）
     */
    function snapshot() external onlyOwner returns (uint256) {
        _currentSnapshotId++;
        
        // 不需要立即存儲所有餘額，按需查詢時計算
        Snapshot storage snap = _snapshots[_currentSnapshotId];
        snap.id = _currentSnapshotId;
        snap.totalSupply = totalSupply();
        
        return _currentSnapshotId;
    }
    
    /**
     * @dev 獲取快照時的餘額
     */
    function balanceOfAt(address account, uint256 snapshotId) 
        external 
        view 
        returns (uint256) 
    {
        require(snapshotId > 0 && snapshotId <= _currentSnapshotId, "Invalid snapshot");
        
        // 如果快照時有記錄，返回記錄的值
        if (_snapshots[snapshotId].balances[account] > 0) {
            return _snapshots[snapshotId].balances[account];
        }
        
        // 否則返回當前餘額（簡化實現）
        return balanceOf(account);
    }
    
    /**
     * @dev 獲取快照時的總供應量
     */
    function totalSupplyAt(uint256 snapshotId) 
        external 
        view 
        returns (uint256) 
    {
        require(snapshotId > 0 && snapshotId <= _currentSnapshotId, "Invalid snapshot");
        return _snapshots[snapshotId].totalSupply;
    }
    
    /**
     * @dev 獲取當前快照 ID
     */
    function getCurrentSnapshotId() external view returns (uint256) {
        return _currentSnapshotId;
    }
    
    /**
     * @dev 在轉帳時更新快照餘額
     */
    function _beforeTokenTransfer(address from, address to) internal {
        if (_currentSnapshotId > 0) {
            Snapshot storage snap = _snapshots[_currentSnapshotId];
            
            // 記錄快照時的餘額
            if (from != address(0) && snap.balances[from] == 0) {
                snap.balances[from] = balanceOf(from);
            }
            if (to != address(0) && snap.balances[to] == 0) {
                snap.balances[to] = balanceOf(to);
            }
        }
    }

    /**
     * @dev 暫停/恢復
     */
    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }

    /**
     * @dev 檢查 KYC 狀態
     */
    function _checkKYC(address account) internal view {
        if (kycEnabled && kycVerifier != address(0)) {
            (bool success, bytes memory data) = kycVerifier.staticcall(
                abi.encodeWithSignature("isKYCed(address)", account)
            );
            require(success && abi.decode(data, (bool)), "KYC required");
        }
    }

    // 必需的覆寫
    function _update(address from, address to, uint256 value)
        internal
        override
        whenNotPaused
    {
        // 在轉帳前更新快照
        _beforeTokenTransfer(from, to);
        
        // KYC 檢查（不檢查零地址和 vault）
        if (from != address(0) && from != vault) {
            _checkKYC(from);
        }
        if (to != address(0) && to != vault) {
            _checkKYC(to);
        }
        
        super._update(from, to, value);
    }
}

