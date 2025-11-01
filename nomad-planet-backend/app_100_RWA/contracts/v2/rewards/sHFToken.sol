// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "../base/KYCERC20.sol";

/**
 * @title sHFToken
 * @dev SCMH 質押獎勵代幣 - Staked House Fraction
 * 
 * 功能：
 * - 支援動態鑄造（僅質押池可呼叫）
 * - 轉帳時收取 1% 銷毀費（可調整）
 * - 可設定供應上限（TBD 參數）
 * - 自動 KYC 檢查（來自 KYCERC20 基類）
 */
contract sHFToken is KYCERC20 {
    // MINTER_ROLE 已在 KYCERC20 基類中定義，無需重複聲明

    // 轉帳銷毀費（基點，100 = 1%）
    uint256 public transferFeeBP = 100;

    // 供應上限（1億枚已預鑄造）
    uint256 public constant SUPPLY_CAP = 100_000_000 * 1e18;
    
    // 財政庫地址（持有預鑄造的代幣）
    address public immutable treasury;

    // 事件
    event TransferFeeUpdated(uint256 oldFee, uint256 newFee);
    event SupplyCapUpdated(uint256 oldCap, uint256 newCap);
    event TokensBurned(address indexed account, uint256 amount);

    /**
     * @dev 建構子
     * @param kycGateAddress KYC 門控合約地址
     * @param admin 管理員地址
     * @param treasury_ 財政庫地址（接收預鑄造代幣）
     */
    constructor(
        address kycGateAddress,
        address admin,
        address treasury_
    ) KYCERC20("Staked House Fraction", "sHF", kycGateAddress, admin) {
        require(treasury_ != address(0), "Invalid treasury");
        treasury = treasury_;
        
        // 設置 Treasury 為豁免地址
        isExempt[treasury_] = true;
        
        // 預鑄造全部供應量到財政庫
        _mint(treasury_, SUPPLY_CAP);
    }

    /**
     * @dev 轉移代幣給質押者（僅 MINTER_ROLE）
     * @param to 接收地址
     * @param amount 轉移數量
     * @notice 此函數由質押池調用，從財政庫轉移預鑄造代幣給質押者
     */
    function mint(address to, uint256 amount) external onlyRole(MINTER_ROLE) {
        require(to != address(0), "Cannot mint to zero address");
        require(amount > 0, "Amount must be > 0");
        
        // 從財政庫轉移給用戶
        _transfer(treasury, to, amount);
    }

    /**
     * @dev 批量轉移
     */
    function batchMint(address[] calldata recipients, uint256[] calldata amounts) external onlyRole(MINTER_ROLE) {
        require(recipients.length == amounts.length, "Arrays length mismatch");
        
        for (uint256 i = 0; i < recipients.length; i++) {
            require(recipients[i] != address(0), "Cannot mint to zero address");
            require(amounts[i] > 0, "Amount must be > 0");
            
            _transfer(msg.sender, recipients[i], amounts[i]);
        }
    }

    /**
     * @dev 燒毀代幣
     */
    function burn(uint256 amount) external {
        _burn(msg.sender, amount);
        emit TokensBurned(msg.sender, amount);
    }

    /**
     * @dev 設置轉帳銷毀費
     */
    function setTransferFee(uint256 newFeeBP) external onlyRole(ADMIN_ROLE) {
        require(newFeeBP <= 1000, "Fee must be <= 10%"); // 最多 10%
        uint256 oldFee = transferFeeBP;
        transferFeeBP = newFeeBP;
        emit TransferFeeUpdated(oldFee, newFeeBP);
    }

    /**
     * @dev 設置供應上限（已移除，使用常數 SUPPLY_CAP）
     */
    function setSupplyCap(uint256 /* newCap */) external view onlyRole(ADMIN_ROLE) {
        // 此函數已被移除，供應上限固定為 1 億枚
        revert("Supply cap is fixed");
    }

    /**
     * @dev 覆寫 _update 以實現銷毀費
     */
    function _update(address from, address to, uint256 value) internal virtual override {
        // 計算銷毀費（僅在轉帳時收取，非鑄造非銷毀）
        if (from != address(0) && to != address(0) && !isExempt[from]) {
            uint256 burnAmount = (value * transferFeeBP) / 10000;
            
            if (burnAmount > 0) {
                // 先銷毀費用部分
                super._update(from, address(0), burnAmount);
                emit TokensBurned(from, burnAmount);
                
                // 再轉帳剩餘部分
                value -= burnAmount;
            }
        }

        super._update(from, to, value);
    }
}

