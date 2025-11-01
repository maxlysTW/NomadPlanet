// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Votes.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title SPOD Token
 * @dev 平台主代幣，用於收益發放和治理投票
 * 
 * 功能：
 * - ERC20 基本功能
 * - ERC20Permit 無 Gas 轉帳授權
 * - ERC20Votes 治理投票功能
 * - AccessControl 權限管理
 * - Pausable 緊急暫停
 * - ReentrancyGuard 防重入攻擊
 */
contract SPOD is ERC20, ERC20Permit, ERC20Votes, AccessControl, Pausable, ReentrancyGuard {
    // 角色定義
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant BURNER_ROLE = keccak256("BURNER_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");
    
    // 最大供應量：1000萬枚 SPOD
    uint256 public constant MAX_SUPPLY = 10_000_000 * 10**18;
    
    // 事件
    event TokensMinted(address indexed to, uint256 amount);
    event TokensBurned(address indexed from, uint256 amount);
    event EmergencyPause(address indexed admin);
    event EmergencyUnpause(address indexed admin);
    
    /**
     * @dev 建構子
     * @param initialSupply 初始供應量（建議設為總供應量的 20-30%）
     * @param admin 管理員地址
     * @param treasury 國庫地址（接收初始代幣）
     */
    constructor(
        uint256 initialSupply,
        address admin,
        address treasury
    ) ERC20("SPOD Token", "SPOD") ERC20Permit("SPOD Token") {
        require(admin != address(0), "Invalid admin");
        require(treasury != address(0), "Invalid treasury");
        require(initialSupply <= MAX_SUPPLY, "Initial supply exceeds max");
        
        // 設定角色
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(MINTER_ROLE, admin);
        _grantRole(BURNER_ROLE, admin);
        _grantRole(PAUSER_ROLE, admin);
        
        // 鑄造初始供應量給國庫
        _mint(treasury, initialSupply);
        
        emit TokensMinted(treasury, initialSupply);
    }
    
    /**
     * @dev 鑄造新代幣（僅限 MINTER_ROLE）
     * @param to 接收地址
     * @param amount 鑄造數量
     */
    function mint(address to, uint256 amount) external onlyRole(MINTER_ROLE) whenNotPaused nonReentrant {
        require(totalSupply() + amount <= MAX_SUPPLY, "Exceeds max supply");
        require(to != address(0), "Invalid recipient");
        
        _mint(to, amount);
        emit TokensMinted(to, amount);
    }
    
    /**
     * @dev 銷毀代幣（僅限 BURNER_ROLE）
     * @param from 銷毀來源地址
     * @param amount 銷毀數量
     */
    function burn(address from, uint256 amount) external onlyRole(BURNER_ROLE) whenNotPaused nonReentrant {
        require(from != address(0), "Invalid address");
        
        _burn(from, amount);
        emit TokensBurned(from, amount);
    }
    
    /**
     * @dev 緊急暫停（僅限 PAUSER_ROLE）
     */
    function emergencyPause() external onlyRole(PAUSER_ROLE) {
        _pause();
        emit EmergencyPause(msg.sender);
    }
    
    /**
     * @dev 解除暫停（僅限 PAUSER_ROLE）
     */
    function emergencyUnpause() external onlyRole(PAUSER_ROLE) {
        _unpause();
        emit EmergencyUnpause(msg.sender);
    }
    
    /**
     * @dev 批量轉帳（節省 Gas）
     * @param recipients 接收地址陣列
     * @param amounts 轉帳數量陣列
     */
    function batchTransfer(
        address[] calldata recipients,
        uint256[] calldata amounts
    ) external whenNotPaused nonReentrant {
        require(recipients.length == amounts.length, "Arrays length mismatch");
        require(recipients.length > 0, "Empty arrays");
        
        for (uint256 i = 0; i < recipients.length; i++) {
            _transfer(msg.sender, recipients[i], amounts[i]);
        }
    }
    
    /**
     * @dev 獲取可鑄造數量
     * @return 剩餘可鑄造數量
     */
    function getMintableAmount() external view returns (uint256) {
        return MAX_SUPPLY - totalSupply();
    }
    
    /**
     * @dev 獲取代幣資訊
     * @return tokenName 代幣名稱
     * @return tokenSymbol 代幣符號
     * @return tokenDecimals 小數位數
     * @return tokenTotalSupply 總供應量
     * @return tokenMaxSupply 最大供應量
     */
    function getTokenInfo() external view returns (
        string memory tokenName,
        string memory tokenSymbol,
        uint8 tokenDecimals,
        uint256 tokenTotalSupply,
        uint256 tokenMaxSupply
    ) {
        return (
            name(),
            symbol(),
            decimals(),
            totalSupply(),
            MAX_SUPPLY
        );
    }
    
    // ========== Override Functions ==========
    
    /**
     * @dev 覆寫 _update 以支援投票功能
     */
    function _update(address from, address to, uint256 value)
        internal
        override(ERC20, ERC20Votes)
        whenNotPaused
    {
        super._update(from, to, value);
    }
    
    /**
     * @dev 覆寫 nonces 以支援 Permit 功能
     */
    function nonces(address owner)
        public
        view
        override(ERC20Permit, Nonces)
        returns (uint256)
    {
        return super.nonces(owner);
    }
}
